"""Writes includes/app.php of WordPower and Games from tools/app-template.php.txt. Run from the repo root."""
R='plugins/'
T=open('tools/app-template.php.txt').read()
BAR='''/** Inside the app the website menu is hidden, so every game gets a bar with a way back to all games. */
add_action( 'wp_body_open', function () {
	if ( ! epg_app_here() ) return;
	echo '<div class="epg-appbar"><span>Easy Peasy Games</span>' . ( is_singular( 'epg_game' ) || is_tax( 'epg_cat' ) ? '<a href="' . esc_url( home_url( epg_app_start_rel() ) ) . '">All Games</a>' : '' ) . '</div>';
} );

'''.replace("home_url( epg_app_start_rel() )","epg_app_start()")
C=[dict(P='epw',U='EPW',NAME='Easy Peasy WordPower',SHORT='WordPower',DESC='Learn English words with Urdu meanings, pictures, practice and tests.',START='/wordpower/',SCOPE='/wordpower/',CARD='WordPower App',
 HERE="$post instanceof WP_Post && has_shortcode( $post->post_content, 'easy_peasy_wordpower' )",BAR='',PLACE="var a=document.getElementById('epw-app');if(a&&a.parentNode)a.parentNode.insertBefore(card,a);",d='easy-peasy-wordpower'),
 dict(P='epg',U='EPG',NAME='Easy Peasy Games',SHORT='English Games',DESC='English learning games for kids and adults.',START='/games/',SCOPE='/game',CARD='English Games App',
 HERE="is_singular( 'epg_game' ) || is_tax( 'epg_cat' ) || ( $post instanceof WP_Post && ( @START_HERE@ ) )".replace('@START_HERE@',"untrailingslashit( $path ) === untrailingslashit( epg_app_start() )"),BAR=BAR,
 PLACE="var g=document.querySelector('.ezg-gallery'),w=document.querySelector('.ezg-wrap');if(g)g.parentNode.insertBefore(card,g);else if(w)w.parentNode.insertBefore(card,w.nextSibling);",d='easy-peasy-games')]
for c in C:
    t=T
    for k in('BAR','HERE','PLACE','NAME','SHORT','DESC','START','SCOPE','CARD','P','U'): t=t.replace('@'+k+'@',c[k])
    assert '@' not in t.replace('@media','')
    open(R+c['d']+'/includes/app.php','w').write(t)
