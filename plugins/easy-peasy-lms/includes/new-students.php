<?php
/**
 * 1.20.0: the family chooses a level and a class time for every child on the registration form,
 * new students are shown to teachers by name and level only, and dates are day, month, year.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* ---------- Class times on the registration form ---------- */

/** Groups that are not offered on the form (one-to-one classes, full classes). */
function epe_groups_hidden() {
	$l = get_option( 'epe_groups_hidden', array() );
	return is_array( $l ) ? array_map( 'intval', $l ) : array();
}
function epe_group_set_hidden( $gid, $hide ) {
	$l = array_diff( epe_groups_hidden(), array( (int) $gid ) );
	if ( $hide ) $l[] = (int) $gid;
	update_option( 'epe_groups_hidden', array_values( $l ), false );
}
function epe_group_form_field( $g ) {
	return epe_field( 'On the registration form', epe_select( 'on_form', array( 'show' => 'Show this class time', 'hide' => 'Hide (one-to-one or full class)' ), $g && in_array( (int) $g->id, epe_groups_hidden(), true ) ? 'hide' : 'show' ), 'Families choose from the class times you show.' );
}

/** Class times a family may choose: id => array( level, label ). The group name is only shown when the time alone is not clear. */
function epe_form_classes() {
	$hide = epe_groups_hidden();
	$list = array(); $seen = array();
	foreach ( epe_get_groups() as $g ) {
		if ( 'active' !== $g->status || in_array( (int) $g->id, $hide, true ) || ! epe_valid_level( $g->level ) ) continue;
		$t = trim( (string) $g->class_time );
		$when = $t ? $t . ( $g->days ? ' · ' . $g->days : '' ) : $g->name . ( $g->days ? ' · ' . $g->days : '' );
		$k = $g->level . '|' . $when;
		$seen[ $k ] = isset( $seen[ $k ] ) ? $seen[ $k ] + 1 : 1;
		$list[ (int) $g->id ] = array( 'level' => $g->level, 'label' => $when, 'key' => $k, 'name' => $g->name );
	}
	foreach ( $list as $id => $c ) {
		if ( $seen[ $c['key'] ] > 1 && false === strpos( $c['label'], $c['name'] ) ) $list[ $id ]['label'] .= ' · ' . $c['name'];
		unset( $list[ $id ]['key'], $list[ $id ]['name'] );
	}
	return $list;
}

/** The two boxes for one child. Without JavaScript every class time is listed with its level. */
function epe_child_class_fields( $n, $level = '', $gid = '', $required = false ) {
	$levels = epe_level_options() + array( 'help' => 'Not sure, please help us' );
	$h  = epe_field( 'Child ' . $n . ' level', epe_select( 'child_levels[]', $levels, $level, 'Choose level', 'class="epe-kl"' . ( $required ? ' required' : '' ) ) );
	$o  = '<select name="child_groups[]" class="epe-kg"' . ( $required ? ' required' : '' ) . '><option value="">Choose class time</option>';
	foreach ( epe_form_classes() as $id => $c ) $o .= '<option value="' . (int) $id . '" data-level="' . esc_attr( $c['level'] ) . '" data-t="' . esc_attr( $c['label'] ) . '"' . selected( (string) $gid, (string) $id, false ) . '>' . esc_html( $c['label'] . ' (' . epe_level_label( $c['level'] ) . ')' ) . '</option>';
	$o .= '<option value="none"' . selected( $gid, 'none', false ) . '>Another time, please contact us</option></select>';
	return $h . epe_field( 'Child ' . $n . ' class time', $o );
}

/** Shows only the class times of the chosen level. */
function epe_child_class_js() {
	return <<<'JS'
<script>(function(){
document.querySelectorAll('.epe-regform .epe-kid').forEach(function(k){
	var l=k.querySelector('.epe-kl'),g=k.querySelector('.epe-kg');if(!l||!g)return;
	var all=[].slice.call(g.querySelectorAll('option[data-level]')).map(function(o){return{v:o.value,l:o.getAttribute('data-level'),t:o.getAttribute('data-t')}}),first=true;
	function add(v,t){var o=document.createElement('option');o.value=v;o.textContent=t;g.appendChild(o)}
	function fill(){
		var keep=g.value,fit=all.filter(function(o){return o.l===l.value});g.textContent='';
		if(!l.value){add('','Choose level first')}
		else if(!fit.length){add('none',l.value==='help'?'We will help you choose':'We will contact you about the time')}
		else{add('','Choose class time');fit.forEach(function(o){add(o.v,o.t)});add('none','Another time, please contact us')}
		if([].some.call(g.options,function(o){return o.value===keep}))g.value=keep;first=false}
	l.addEventListener('change',fill);fill();
	function need(){[l,g,k.querySelector('input[name="child_names[]"]')].forEach(function(x){if(x)x.required=!k.hidden})}
	need();if(window.MutationObserver)new MutationObserver(function(){if(k.hidden){l.value='';fill()}need()}).observe(k,{attributes:true,attributeFilter:['hidden']});
});})();</script>
JS;
}

/** Checks one child's choice. Returns array( level, group id ) or an error text. */
function epe_child_class_check( $name, $level, $gid ) {
	if ( '' === $level ) return 'Please choose the level of ' . $name . '.';
	if ( 'help' === $level ) return array( '', 0 );
	$level = epe_valid_level( $level );
	if ( ! $level ) return 'Please choose the level of ' . $name . '.';
	$fit = array_filter( epe_form_classes(), function ( $c ) use ( $level ) { return $c['level'] === $level; } );
	if ( 'none' === $gid || ! $fit ) return array( $level, 0 );
	if ( ! isset( $fit[ (int) $gid ] ) ) return 'Please choose a class time for ' . $name . '.';
	return array( $level, (int) $gid );
}

/* ---------- New students, for teachers: name and level only ---------- */

function epe_student_added_at( $sid ) {
	$u = get_userdata( $sid );
	return $u ? strtotime( $u->user_registered . ' UTC' ) : 0;
}

/** Active students who are in no class yet, newest first. */
function epe_students_without_group() {
	global $wpdb;
	$in  = array_flip( array_map( 'intval', $wpdb->get_col( 'SELECT DISTINCT student_id FROM ' . epe_table( 'group_students' ) ) ) );
	$out = array();
	foreach ( epe_users( 'epe_student' ) as $s ) {
		if ( isset( $in[ (int) $s->ID ] ) || ! in_array( epe_student_state( $s->ID ), array( 'active', 'not-started' ), true ) ) continue;
		$out[ (int) $s->ID ] = epe_student_added_at( $s->ID );
	}
	arsort( $out );
	return array_keys( $out );
}

/** Names for a teacher's list. The username is only added when two students look the same. */
function epe_teacher_student_options() {
	$o = array(); $n = array(); $login = array();
	foreach ( epe_users( 'epe_student' ) as $s ) {
		$lv = get_user_meta( $s->ID, 'epe_level', true );
		$t  = $s->display_name . ( $lv ? ' (' . epe_level_label( $lv ) . ')' : '' );
		$o[ $s->ID ] = $t; $login[ $s->ID ] = $s->user_login;
		$n[ $t ] = isset( $n[ $t ] ) ? $n[ $t ] + 1 : 1;
	}
	foreach ( $o as $id => $t ) if ( $n[ $t ] > 1 ) $o[ $id ] = $t . ' · ' . $login[ $id ];
	return $o;
}

function epe_new_students_card() {
	$uid  = get_current_user_id();
	$mine = array();
	foreach ( epe_get_groups( $uid ) as $g ) if ( 'active' === $g->status ) $mine[ $g->id ] = $g;
	$opts = array_map( 'epe_group_label', $mine );

	$rows = array();
	$free = epe_students_without_group();
	foreach ( array_slice( $free, 0, 40 ) as $sid ) {
		$lv   = get_user_meta( $sid, 'epe_level', true );
		$pick = '';
		foreach ( $mine as $g ) if ( $g->level === $lv ) { $pick = $g->id; break; }
		$rows[] = array(
			'<strong>' . esc_html( epe_name( $sid ) ) . '</strong>', esc_html( $lv ? epe_level_label( $lv ) : 'Not chosen yet' ), esc_html( wp_date( 'j M Y', epe_student_added_at( $sid ) ) ),
			$opts ? epe_form( 'epe_group_add_students', false, 'epe-inline-form' ) . '<input type="hidden" name="students[]" value="' . (int) $sid . '">' . epe_select( 'group_id', $opts, $pick, 'Choose class', 'required aria-label="Class"' ) . ' <button class="epe-btn epe-btn-small">Add To Class</button></form>' : '<span class="epe-muted">Create a group in My Classes first.</span>',
		);
	}
	$new = array();
	foreach ( $mine as $g ) foreach ( epe_group_student_ids( $g->id ) as $sid ) {
		if ( epe_student_added_at( $sid ) < time() - 7 * DAY_IN_SECONDS ) continue;
		$new[] = '<li><strong>' . esc_html( epe_name( $sid ) ) . '</strong> · ' . esc_html( epe_level_label( get_user_meta( $sid, 'epe_level', true ) ) . ' · ' . epe_group_label( $g ) ) . '</li>';
	}
	if ( ! $rows && ! $new ) return '';
	$h = '';
	if ( $new ) $h .= '<h4>New In Your Classes This Week</h4><ul class="epe-people">' . implode( '', $new ) . '</ul>';
	if ( $rows ) {
		$head = array( 'Student', 'Level', 'Joined the portal', '' );
		$h   .= '<h4>Not In A Class Yet</h4>' . epe_table_html( $head, array_slice( $rows, 0, 6 ) );
		if ( count( $rows ) > 6 ) $h .= epe_details( 'Show ' . ( count( $rows ) - 6 ) . ' More', epe_table_html( $head, array_slice( $rows, 6 ) ) . ( count( $free ) > 40 ? '<p class="epe-muted">The newest 40 of ' . count( $free ) . ' are shown. All students are in My Classes, + Add Students.</p>' : '' ) );
	}
	return epe_card( 'New Students (' . ( count( $free ) + count( $new ) ) . ')', $h );
}

/* ---------- Dates: day, month, year ---------- */

/**
 * The browser shows a date box in its own order (month first on many computers). Three boxes replace it.
 * The original box stays in the form (hidden) and keeps sending the same value, so nothing else changes.
 */
function epe_dmy_js() {
	return <<<'JS'
(function(){
var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function two(n){return(n<10?'0':'')+n}
function make(i){
	if(i.epeDmy)return;i.epeDmy=true;
	var w=document.createElement('span'),now=new Date().getFullYear(),v=/^(\d{4})-(\d\d)-(\d\d)$/.exec(i.value),max=i.getAttribute('max')||'',req=i.required,s=[];
	w.className='epe-dmy';
	function sel(label,items){var e=document.createElement('select'),o=document.createElement('option');e.setAttribute('aria-label',label);e.required=req;o.value='';o.textContent=label;e.appendChild(o);items.forEach(function(x){o=document.createElement('option');o.value=x[0];o.textContent=x[1];e.appendChild(o)});w.appendChild(e);s.push(e);return e}
	var d=[],y=[],a=now-3,b=max?+max.slice(0,4):now+4,k;for(k=1;k<32;k++)d.push([k,k]);
	if(v){a=Math.min(a,+v[1]);b=Math.max(b,+v[1])}for(k=a;k<=b;k++)y.push([k,k]);
	sel('Day',d);sel('Month',M.map(function(m,n){return[n+1,m]}));sel('Year',y);
	function show(){var q=/^(\d{4})-(\d\d)-(\d\d)$/.exec(i.value);s[0].value=q?+q[3]:'';s[1].value=q?+q[2]:'';s[2].value=q?+q[1]:''}
	show();
	w.addEventListener('change',function(e){
		e.stopPropagation();var D=+s[0].value,m=+s[1].value,Y=+s[2].value,old=i.value,nv='';
		if(D&&m&&Y){D=Math.min(D,new Date(Y,m,0).getDate());nv=Y+'-'+two(m)+'-'+two(D);if(max&&nv>max)nv=max}
		i.value=nv;if(nv)show();
		var part=!nv&&(D||m||Y);s.forEach(function(x){x.required=!!(req||part)});
		if(nv!==old&&!part)i.dispatchEvent(new Event('change',{bubbles:true}));
	});
	i.required=false;i.hidden=true;i.style.setProperty('display','none','important');i.parentNode.insertBefore(w,i);
	if(i.form)i.form.addEventListener('reset',function(){setTimeout(show,0)});
}
function all(){document.querySelectorAll('.epe-app input[type=date]').forEach(make)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
})();
JS;
}
