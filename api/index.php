<?php
declare(strict_types=1);
// Small, same-origin JSON API. Sessions protect MJ writes; player orders are
// recalculated against the published shop, never against client-supplied prices.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Strict','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
if (!@session_start()) { http_response_code(503); echo json_encode(['error'=>'Les sessions PHP sont indisponibles. Vérifiez le dossier de sessions de l’hébergement.']); exit; }
$configFile = __DIR__ . '/config.local.php';
$config = is_file($configFile) ? require $configFile : [];
$hash = (string)($config['admin_password_hash'] ?? getenv('FABULA_ADMIN_PASSWORD_HASH') ?: '');
$configured = !empty(password_get_info($hash)['algo']);
$storage = $config['storage_dir'] ?? (getenv('FABULA_STORAGE_DIR') ?: __DIR__ . '/storage');
function reply(array $data, int $status=200): never { http_response_code($status); echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR); exit; }
function fail(string $message, int $status=400): never { reply(['error'=>$message],$status); }
function body(): array {
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0)>2000000) fail('Requête trop volumineuse.',413);
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('Une requête JSON est requise.',415);
    $raw=file_get_contents('php://input',false,null,0,2000001);
    if ($raw===false || strlen($raw)>2000000) fail('Requête trop volumineuse.',413);
    try { $value=json_decode($raw,true,32,JSON_THROW_ON_ERROR); } catch (Throwable $e) { fail('JSON invalide.'); }
    if (!is_array($value)) fail('Objet JSON requis.');
    return $value;
}
function admin(bool $write=false): void {
    if (empty($_SESSION['admin'])) fail('Connexion MJ requise.',401);
    if ($write && (!is_string($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null) || !hash_equals($_SESSION['csrf'] ?? '',$_SERVER['HTTP_X_CSRF_TOKEN']))) fail('Session expirée : reconnectez-vous.',403);
}
function text(mixed $value,int $max,bool $empty=false): string { if(!is_string($value)||strlen($value)>$max||(!$empty&&trim($value)===''))fail('Texte absent ou trop long.');return $value; }
function id(mixed $value): string { if(!is_string($value)||!preg_match('/^[a-zA-Z0-9_-]{1,120}$/D',$value))fail('Identifiant invalide.');return $value; }
function creation(array $entry): array {
    $key=id($entry['id']??null);$c=$entry['config']??null;
    if(!is_array($c)||($c['mode']??'')!=='forge'||!in_array($c['type']??'', ['weapon','armor','shield','accessory'],true))fail('Création invalide.');
    text($c['name']??null,400,true);text($c['base']??null,100);text($c['quality']??null,100);
    if(isset($c['notes']))text($c['notes'],6000,true);
    if(strlen(json_encode($c,JSON_THROW_ON_ERROR))>12000)fail('Création trop volumineuse.');
    // Store only the fields used by the forge; ignore arbitrary object properties.
    $fields=['mode','type','base','name','a','b','element','hands','damage','precision','quality','variant','species','level','hero','notes','qualityFamily','originFilter','visualId','visualEffect','visualColor','resourceBonus'];
    return ['id'=>$key,'config'=>array_intersect_key($c,array_flip($fields))];
}
function shop(array $s): array {
    if(($s['version']??0)!==1)fail('Version de boutique invalide.');
    $result=['version'=>1,'id'=>id($s['id']??null),'name'=>text($s['name']??null,400),'description'=>text($s['description']??null,6000,true),'items'=>[]];
    if(!is_array($s['items']??null)||count($s['items'])<1||count($s['items'])>350)fail('Une boutique doit contenir 1 à 350 objets.');
    $seen=[];
    foreach($s['items'] as $x){if(!is_array($x))fail('Article invalide.');$key=id($x['id']??null);if(isset($seen[$key]))fail('Article répété.');$seen[$key]=true;
        $price=$x['price']??null;if(!is_int($price)||$price<0||$price>1000000)fail('Prix invalide.');$item=['id'=>$key,'price'=>$price];
        if(isset($x['config']))$item['config']=creation(['id'=>$key,'config'=>$x['config']])['config'];
        $result['items'][]=$item;
    }
    return $result;
}
function readData(string $name): array {
    global $storage;$file=$storage.'/'.$name.'.json';
    if(!is_file($file))return ['version'=>1,'entries'=>[]];
    try{$data=json_decode((string)file_get_contents($file),true,64,JSON_THROW_ON_ERROR);}catch(Throwable $e){fail('Fichier de données illisible. Restaurez sa sauvegarde.',500);}
    if(!is_array($data)||!is_array($data['entries']??null))fail('Fichier de données invalide.',500);return $data;
}
function mutate(string $name,callable $change): array {
    global $storage;if(!is_dir($storage)&&!@mkdir($storage,0700,true))fail('Le dossier JSON ne peut pas être créé.',500);
    $lock=@fopen($storage.'/'.$name.'.lock','c');if(!$lock||!flock($lock,LOCK_EX))fail('Le stockage JSON est indisponible.',503);
    try{$data=$change(readData($name));$file=$storage.'/'.$name.'.json';$tmp=tempnam($storage,'write-');if($tmp===false)throw new RuntimeException();
        $json=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n";
        if(file_put_contents($tmp,$json,LOCK_EX)===false)throw new RuntimeException();@chmod($tmp,0600);
        if(is_file($file)&&!copy($file,$storage.'/'.$name.'.backup.json'))throw new RuntimeException();
        if(!rename($tmp,$file))throw new RuntimeException();
        return $data;
    }catch(Throwable $e){if(isset($tmp)&&is_file($tmp))@unlink($tmp);fail('Écriture JSON impossible. Vérifiez les permissions du dossier de stockage.',500);
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function upsert(string $name,array $entry): void { mutate($name,function($data)use($entry){$found=false;foreach($data['entries'] as &$old){if($old['id']===$entry['id']){$old=$entry;$found=true;break;}}unset($old);if(!$found)$data['entries'][]=$entry;return $data;}); }
$action=$_GET['action']??'health';$method=$_SERVER['REQUEST_METHOD'];
try {
 if($action==='health'&&$method==='GET')reply(['configured'=>$configured,'authenticated'=>!empty($_SESSION['admin']),'csrf'=>!empty($_SESSION['admin'])?($_SESSION['csrf']??''):null]);
 if(!$configured)fail('Configurez le mot de passe MJ dans api/config.local.php.',503);
 if($action==='login'&&$method==='POST'){
    $input=body();$password=text($input['password']??null,1024);
    if(($_SESSION['login_blocked_until']??0)>time())fail('Trop de tentatives. Réessayez dans quelques minutes.',429);
    if(!password_verify($password,$hash)){$_SESSION['failures']=($_SESSION['failures']??0)+1;if($_SESSION['failures']>=8)$_SESSION['login_blocked_until']=time()+300;fail('Mot de passe incorrect.',401);}
    session_regenerate_id(true);$_SESSION=['admin'=>true,'csrf'=>bin2hex(random_bytes(32))];reply(['authenticated'=>true,'csrf'=>$_SESSION['csrf']]);
 }
 if($action==='logout'&&$method==='POST'){admin(true);$_SESSION=[];session_destroy();reply(['ok'=>true]);}
 if($action==='creations'&&$method==='GET')reply(readData('creations'));
 if($action==='creation'&&$method==='POST'){admin(true);$entry=creation(body());upsert('creations',$entry);reply(['entry'=>$entry]);}
 if($action==='creation'&&$method==='DELETE'){admin(true);$key=id($_GET['id']??null);mutate('creations',function($d)use($key){$d['entries']=array_values(array_filter($d['entries'],fn($e)=>$e['id']!==$key));return $d;});reply(['ok'=>true]);}
 if($action==='shops'&&$method==='GET'){admin();reply(readData('boutiques'));}
 if($action==='shop'&&$method==='GET'){$key=id($_GET['id']??null);foreach(readData('boutiques')['entries'] as $s)if($s['id']===$key&&!empty($s['published']))reply(['shop'=>$s]);fail('Boutique introuvable ou non publiée.',404);}
 if($action==='shop'&&$method==='POST'){admin(true);$input=body();$entry=shop($input['shop']??[]);$requested=$input['published']??null;if($requested!==null&&!is_bool($requested))fail('Publication invalide.');
    mutate('boutiques',function($data)use(&$entry,$requested){if($requested===true&&str_starts_with($entry['id'],'draft-')){$ids=array_column($data['entries'],'id');do{$entry['id']='boutique-'.bin2hex(random_bytes(12));}while(in_array($entry['id'],$ids,true));}$old=null;foreach($data['entries'] as $e)if($e['id']===$entry['id'])$old=$e;$entry['published']=$requested??($old['published']??false);$entry['updatedAt']=gmdate('c');$data['entries']=array_values(array_filter($data['entries'],fn($e)=>$e['id']!==$entry['id']));$data['entries'][]=$entry;return $data;});reply(['shop'=>$entry]);}
 if($action==='shop'&&$method==='DELETE'){admin(true);$key=id($_GET['id']??null);mutate('boutiques',function($d)use($key){$d['entries']=array_values(array_filter($d['entries'],fn($e)=>$e['id']!==$key));return $d;});reply(['ok'=>true]);}
 if($action==='orders'&&$method==='GET'){admin();reply(readData('achats'));}
 if($action==='order'&&$method==='POST'){
    $input=body();$key=id($input['shopId']??null);$selected=null;foreach(readData('boutiques')['entries'] as $s)if($s['id']===$key&&!empty($s['published']))$selected=$s;if(!$selected)fail('Boutique introuvable.',404);
    if(($_SESSION['order_count']??0)>=30&&($_SESSION['order_since']??0)>time()-60)fail('Trop de demandes. Patientez une minute.',429);
    if(($_SESSION['order_since']??0)<time()-60){$_SESSION['order_count']=0;$_SESSION['order_since']=time();}$_SESSION['order_count']=($_SESSION['order_count']??0)+1;
    $cart=$input['cart']??null;if(!is_array($cart)||!count($cart)||count($cart)>350)fail('Panier invalide.');
    $catalog=json_decode((string)file_get_contents(dirname(__DIR__).'/data/equipements.json'),true,64,JSON_THROW_ON_ERROR);$names=[];foreach($catalog['items'] as $item)$names[$item['id']]=$item['name'];$offers=[];foreach($selected['items'] as $item)$offers[$item['id']]=$item;
    $lines=[];$total=0;$quantity=0;foreach($cart as $itemId=>$n){if(!isset($offers[$itemId])||!is_int($n)||$n<1||$n>99)fail('Article ou quantité invalide.');$item=$offers[$itemId];$name=$item['config']['name']??($names[$itemId]??null);if(!$name)fail('Article indisponible.');$sum=$item['price']*$n;$total+=$sum;$quantity+=$n;$lines[]=['id'=>$itemId,'name'=>$name,'quantity'=>$n,'unitPrice'=>$item['price'],'total'=>$sum];}
    // Reject a cart calculated from an old shop version rather than silently charging a new price.
    if(($input['expectedTotal']??null)!==$total)fail('Les prix ont changé. Rechargez la boutique avant de confirmer.',409);
    $budget=$input['budget']??null;if($budget!==null&&(!is_int($budget)||$budget<$total||$budget>1000000000))fail('Bourse insuffisante ou invalide.');
    $entry=['version'=>1,'id'=>'achat-'.bin2hex(random_bytes(8)),'shopId'=>$key,'shopName'=>$selected['name'],'player'=>text($input['player']??null,400),'quantity'=>$quantity,'total'=>$total,'lines'=>$lines,'budget'=>$budget,'balance'=>$budget===null?null:$budget-$total,'status'=>'À valider par le MJ','createdAt'=>gmdate('c')];
    mutate('achats',function($data)use($entry){if(count($data['entries'])>=5000)fail('Le registre des achats est plein. Contactez le MJ.',503);$data['entries'][]=$entry;return $data;});reply(['order'=>$entry],201);
 }
 if($action==='order-status'&&$method==='POST'){admin(true);$input=body();$key=id($input['id']??null);$state=$input['status']??'';if(!in_array($state,['Validé par le MJ','Refusé par le MJ'],true))fail('Statut invalide.');$found=false;mutate('achats',function($data)use($key,$state,&$found){foreach($data['entries'] as &$e)if($e['id']===$key){$e['status']=$state;$e['reviewedAt']=gmdate('c');$found=true;}unset($e);return $data;});if(!$found)fail('Achat introuvable.',404);reply(['ok'=>true]);}
 fail('Action ou méthode inconnue.',404);
} catch(Throwable $e) { fail('Erreur serveur. Vérifiez la configuration et les fichiers JSON.',500); }
