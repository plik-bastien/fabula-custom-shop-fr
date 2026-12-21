<?php
declare(strict_types=1);
// API JSON publique : créations et boutiques, sans authentification.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
// Configuration facultative : seul le chemin de stockage est utilisé.
$configFile=__DIR__.'/config.local.php';
$config=is_file($configFile)?require $configFile:[];
$storage=$config['storage_dir']??(getenv('FABULA_STORAGE_DIR')?:__DIR__.'/storage');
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
    global $storage;if(!is_dir($storage)&&!@mkdir($storage,0775,true))fail('Le dossier JSON ne peut pas être créé.',500);
    if(!is_writable($storage))fail('Le dossier de stockage JSON n’est pas accessible en écriture à PHP.',503);
    $lock=@fopen($storage.'/'.$name.'.lock','c');if(!$lock)fail('Impossible de créer le verrou JSON. PHP doit pouvoir écrire dans le dossier storage.',503);if(!flock($lock,LOCK_EX)){fclose($lock);fail('Le serveur ne permet pas le verrouillage des fichiers JSON.',503);}
    try{$data=$change(readData($name));$file=$storage.'/'.$name.'.json';$tmp=tempnam($storage,'write-');if($tmp===false)throw new RuntimeException();
        $json=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n";
        if(file_put_contents($tmp,$json,LOCK_EX)===false)throw new RuntimeException();@chmod($tmp,0664);
        if(is_file($file)&&!copy($file,$storage.'/'.$name.'.backup.json'))throw new RuntimeException();
        if(!rename($tmp,$file))throw new RuntimeException();
        return $data;
    }catch(Throwable $e){if(isset($tmp)&&is_file($tmp))@unlink($tmp);fail('Écriture JSON impossible. Vérifiez les permissions du dossier de stockage.',500);
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function upsert(string $name,array $entry): void { mutate($name,function($data)use($entry){$found=false;foreach($data['entries'] as &$old){if($old['id']===$entry['id']){$old=$entry;$found=true;break;}}unset($old);if(!$found)$data['entries'][]=$entry;return $data;}); }
$action=$_GET['action']??'health';$method=$_SERVER['REQUEST_METHOD'];
try {
 if($action==='health'&&$method==='GET')reply(['ok'=>true,'storageWritable'=>is_dir($storage)?is_writable($storage):is_writable(dirname($storage))]);
 if($action==='creations'&&$method==='GET')reply(readData('creations'));
 if($action==='creation'&&$method==='POST'){$entry=creation(body());upsert('creations',$entry);reply(['entry'=>$entry]);}
 if($action==='creation'&&$method==='DELETE'){$key=id($_GET['id']??null);mutate('creations',function($d)use($key){$d['entries']=array_values(array_filter($d['entries'],fn($e)=>$e['id']!==$key));return $d;});reply(['ok'=>true]);}
 if($action==='shops'&&$method==='GET'){reply(readData('boutiques'));}
 if($action==='shop'&&$method==='GET'){$key=id($_GET['id']??null);foreach(readData('boutiques')['entries'] as $s)if($s['id']===$key&&!empty($s['published']))reply(['shop'=>$s]);fail('Boutique introuvable ou non publiée.',404);}
 if($action==='shop'&&$method==='POST'){$input=body();$entry=shop($input['shop']??[]);$requested=$input['published']??null;if($requested!==null&&!is_bool($requested))fail('Publication invalide.');
    mutate('boutiques',function($data)use(&$entry,$requested){if($requested===true&&str_starts_with($entry['id'],'draft-')){$ids=array_column($data['entries'],'id');do{$entry['id']='boutique-'.bin2hex(random_bytes(12));}while(in_array($entry['id'],$ids,true));}$old=null;foreach($data['entries'] as $e)if($e['id']===$entry['id'])$old=$e;$entry['published']=$requested??($old['published']??false);$entry['updatedAt']=gmdate('c');$data['entries']=array_values(array_filter($data['entries'],fn($e)=>$e['id']!==$entry['id']));$data['entries'][]=$entry;return $data;});reply(['shop'=>$entry]);}
 if($action==='shop'&&$method==='DELETE'){$key=id($_GET['id']??null);mutate('boutiques',function($d)use($key){$d['entries']=array_values(array_filter($d['entries'],fn($e)=>$e['id']!==$key));return $d;});reply(['ok'=>true]);}
 fail('Action ou méthode inconnue.',404);
} catch(Throwable $e) { fail('Erreur serveur. Vérifiez la configuration et les fichiers JSON.',500); }
