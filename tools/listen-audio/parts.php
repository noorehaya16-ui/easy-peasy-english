<?php
$_SERVER['HTTP_HOST']='localhost:8080';
require '/tmp/claude-0/s/986581841108/scratchpad/wpc/wp/wp-load.php';
$S='/tmp/claude-0/s/986581841108/scratchpad';$all=[];$none=[];
foreach(glob($S.'/live/[0-9]*.json') as $f){$d=json_decode(file_get_contents($f),true);if(($d['kind']?:'lesson')!=='lesson')continue;
 $p=epe_listen_parts((string)$d['content']);if(!$p)$none[]=$d['level'].':'.$d['id'];
 foreach($p as $k=>$l){$all[$k]=['id'=>$d['id'],'level'=>$d['level'],'lines'=>$l];}}
file_put_contents($S.'/parts.json',json_encode($all,JSON_UNESCAPED_UNICODE));
$c=0;$sp=0;foreach($all as $a){foreach($a['lines'] as $x)$c+=strlen($x['t']);if($a['lines'][0]['s']!=='')$sp++;}
echo EPE_VERSION,' parts ',count($all),' spoken ',$sp,' chars ',$c,' none ',count($none),"\n";
