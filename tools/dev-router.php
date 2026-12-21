<?php
// Local PHP preview: Apache's .htaccess is not read by php -S.
$url = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
if (preg_match('~(?:^|/)(?:\.git|storage)(?:/|$)|/api/config~', $url) || str_contains($url,'..')) { http_response_code(404); exit; }
return false;
