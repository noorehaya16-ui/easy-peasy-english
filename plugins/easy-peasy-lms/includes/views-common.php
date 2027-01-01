<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_portal_url( $args = array() ) {
	$id  = (int) get_option( 'epe_page_portal' );
	$url = $id ? get_permalink( $id ) : home_url( '/learning-portal/' );
	return $args ? add_query_arg( $args, $url ) : $url;
}

function epe_tab_url( $tab, $args = array() ) {
	return epe_portal_url( array_merge( array( 'tab' => $tab ), $args ) );
}

function epe_current_url() {
	$req = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/';
	return esc_url_raw( home_url( $req ) );
}

function epe_form( $action, $multipart = false, $class = 'epe-form' ) {
	$h  = '<form class="' . esc_attr( $class ) . '" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"' . ( $multipart ? ' enctype="multipart/form-data"' : '' ) . '>';
	$h .= '<input type="hidden" name="action" value="' . esc_attr( $action ) . '">';
	$h .= wp_nonce_field( $action, '_wpnonce', true, false );
	$h .= '<input type="hidden" name="epe_back" value="' . esc_attr( epe_current_url() ) . '">';
	return $h;
}

/** One-button form, e.g. delete / unlink. */
function epe_button_form( $action, $fields, $label, $confirm = '', $class = 'epe-btn epe-btn-small' ) {
	$h = epe_form( $action, false, 'epe-inline' );
	foreach ( $fields as $k => $v ) $h .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( $v ) . '">';
	$h .= '<button class="' . esc_attr( $class ) . '"' . ( $confirm ? ' onclick="return confirm(\'' . esc_js( $confirm ) . '\')"' : '' ) . '>' . esc_html( $label ) . '</button></form>';
	return $h;
}

function epe_field( $label, $input, $hint = '' ) {
	// Checkbox lists hold their own labels, so they must not sit inside another <label>.
	$tag = false !== strpos( $input, 'epe-checks' ) ? 'div' : 'label';
	// Also show the label inside empty boxes, in case a theme hides the label text.
	if ( false === strpos( $input, 'placeholder=' ) && preg_match( '/^<(input|textarea)\b/', $input ) && false === strpos( $input, 'type="file"' ) && false === strpos( $input, 'type="date"' ) ) {
		$input = preg_replace( '/^<(input|textarea)\b/', '<$1 placeholder="' . esc_attr( $label ) . '"', $input, 1 );
	}
	return '<' . $tag . ' class="epe-field"><span>' . esc_html( $label ) . '</span>' . $input . ( $hint ? '<small>' . esc_html( $hint ) . '</small>' : '' ) . '</' . $tag . '>';
}

function epe_input( $name, $value = '', $type = 'text', $attrs = '' ) {
	return '<input type="' . esc_attr( $type ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" ' . $attrs . '>';
}

function epe_select( $name, $options, $selected = '', $placeholder = '', $attrs = '' ) {
	$h = '<select name="' . esc_attr( $name ) . '" ' . $attrs . '>';
	if ( '' !== $placeholder ) $h .= '<option value="">' . esc_html( $placeholder ) . '</option>';
	foreach ( $options as $v => $l ) {
		$h .= '<option value="' . esc_attr( $v ) . '"' . selected( (string) $selected, (string) $v, false ) . '>' . esc_html( $l ) . '</option>';
	}
	return $h . '</select>';
}

function epe_level_options() {
	$o = array();
	foreach ( epe_levels() as $k => $l ) $o[ $k ] = $l['label'] . ' (' . $l['ages'] . ')';
	return $o;
}

function epe_checkboxes( $name, $options, $checked = array() ) {
	if ( ! $options ) return '<p class="epe-muted">Nothing to choose yet.</p>';
	$h = '<div class="epe-checks">';
	foreach ( $options as $v => $l ) {
		$h .= '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $v ) . '"' . checked( in_array( (int) $v, array_map( 'intval', $checked ), true ), true, false ) . '> ' . esc_html( $l ) . '</label>';
	}
	return $h . '</div>';
}

function epe_card( $title, $body, $extra_class = '' ) {
	return '<section class="epe-card ' . esc_attr( $extra_class ) . '">' . ( $title ? '<h3>' . esc_html( $title ) . '</h3>' : '' ) . $body . '</section>';
}

/** Collapsible "add" panel. */
function epe_details( $summary, $body, $open = false ) {
	return '<details class="epe-details"' . ( $open ? ' open' : '' ) . '><summary>' . esc_html( $summary ) . '</summary><div>' . $body . '</div></details>';
}

function epe_table_html( $headers, $rows, $empty = 'Nothing here yet.' ) {
	if ( ! $rows ) return '<p class="epe-muted">' . esc_html( $empty ) . '</p>';
	$h = '<div class="epe-table-wrap"><table class="epe-table"><thead><tr>';
	foreach ( $headers as $th ) $h .= '<th>' . esc_html( $th ) . '</th>';
	$h .= '</tr></thead><tbody>';
	foreach ( $rows as $r ) {
		$h .= '<tr>';
		foreach ( $r as $i => $td ) $h .= '<td data-label="' . esc_attr( isset( $headers[ $i ] ) ? $headers[ $i ] : '' ) . '">' . $td . '</td>';
		$h .= '</tr>';
	}
	return $h . '</tbody></table></div>';
}

function epe_stat( $num, $label, $color = 'purple' ) {
	return '<div class="epe-stat epe-stat-' . esc_attr( $color ) . '"><strong>' . esc_html( $num ) . '</strong><span>' . esc_html( $label ) . '</span></div>';
}

function epe_progress_bar( $pct ) {
	$pct = max( 0, min( 100, (int) $pct ) );
	return '<div class="epe-bar" title="' . $pct . '%"><span style="width:' . $pct . '%"></span></div><small>' . $pct . '%</small>';
}

/** Groups and students a staff member may target, as select options "group:ID" / "student:ID". */
function epe_target_options( $uid = 0 ) {
	$uid    = $uid ? $uid : get_current_user_id();
	$admin  = epe_is_admin( $uid );
	$groups = $admin ? epe_get_groups() : epe_get_groups( $uid );
	$o      = array();
	foreach ( $groups as $g ) {
		if ( 'active' === $g->status ) $o[ 'group:' . $g->id ] = 'Group — ' . epe_group_label( $g ) . ' (' . epe_level_label( $g->level ) . ')';
	}
	$students = $admin ? epe_users( 'epe_student' ) : epe_users( 'epe_student', epe_teacher_student_ids( $uid ) );
	foreach ( $students as $s ) {
		$o[ 'student:' . $s->ID ] = 'Student — ' . $s->display_name;
	}
	return $o;
}

function epe_scope_student_ids() {
	if ( epe_is_admin() ) return array_map( function ( $u ) { return (int) $u->ID; }, epe_users( 'epe_student' ) );
	return epe_teacher_student_ids( get_current_user_id() );
}

/* ---------- Shared staff views ---------- */

function epe_lesson_form( $l = null ) {
	$h  = epe_form( 'epe_save_lesson', true );
	if ( $l ) $h .= '<input type="hidden" name="lesson_id" value="' . (int) $l->id . '">';
	$h .= '<div class="epe-grid2">';
	$h .= epe_field( 'Level', epe_select( 'level', epe_level_options(), $l ? $l->level : ( isset( $_GET['level'] ) ? sanitize_key( $_GET['level'] ) : '' ), 'Choose level', 'required' ) );
	$h .= epe_field( 'Unit', epe_unit_select( $l ), 'The unit this lesson is in. Choose another unit to move it.' );
	$h .= epe_field( 'New unit name', epe_input( 'new_unit', '', 'text', 'placeholder="Only to make a new unit, e.g. Week 3 – Idioms"' ), 'Leave empty to use the unit chosen above.' );
	if ( $l && 'lesson' === ( $l->kind ? $l->kind : 'lesson' ) ) {
		$h .= '<label class="epe-check-line"><input type="checkbox" name="move_children" value="1" checked> Move this lesson\'s quiz and game to the same unit</label>';
	}
	$h .= epe_field( 'Type', epe_select( 'kind', epe_lesson_kinds(), $l && $l->kind ? $l->kind : ( isset( $_GET['kind'] ) ? sanitize_key( $_GET['kind'] ) : 'lesson' ) ), 'Quiz, listening and game items are released like lessons.' );
	$h .= epe_field( 'Order', epe_input( 'sort_order', $l ? $l->sort_order : '', 'number', 'placeholder="1"' ), 'Lessons are listed in this order.' );
	$h .= epe_field( 'Lesson title', epe_input( 'title', $l ? $l->title : '', 'text', 'required placeholder="e.g. Lesson 01 – Alphabets"' ) );
	$h .= '</div>';
	$h .= epe_field( 'Short description', '<textarea name="description" rows="2">' . esc_textarea( $l ? (string) $l->description : '' ) . '</textarea>' );
	$h .= epe_field( 'Lesson content', '<textarea name="content" rows="6">' . esc_textarea( $l ? (string) $l->content : '' ) . '</textarea>', 'Text or HTML. You can paste a YouTube embed code here.' );
	$h .= epe_field( 'Video link', epe_input( 'video_url', $l ? $l->video_url : '', 'url', 'placeholder="https://www.youtube.com/watch?v=…"' ), 'YouTube or Vimeo link — it will play inside the lesson.' );
	$h .= epe_field( 'Attach a file', '<input type="file" name="lesson_file">', 'PDF, image, audio (listening), video, PowerPoint, Word, or an HTML lesson file.' );
	$h .= epe_details( '📝 Quiz questions / 🎮 game words', epe_field( 'Questions or words', '<textarea name="activity" rows="10" placeholder="Only for Quiz, Listening or Game">' . esc_textarea( $l ? (string) $l->activity : '' ) . '</textarea>' ) . epe_activity_help(), $l && $l->activity );
	if ( $l && $l->file_name ) $h .= '<p>Current file: <a href="' . esc_url( epe_file_url( 'lesson', $l->id ) ) . '" target="_blank">' . esc_html( $l->file_name ) . '</a> <label><input type="checkbox" name="remove_file" value="1"> remove</label></p>';
	$h .= '<button class="epe-btn">' . ( $l ? 'Save lesson' : 'Add lesson' ) . '</button></form>';
	return $h;
}

function epe_view_library() {
	$uid    = get_current_user_id();
	$levels = epe_levels();
	$level  = isset( $_GET['level'] ) ? epe_valid_level( sanitize_key( $_GET['level'] ) ) : '';
	$level  = $level ? $level : key( $levels );

	if ( isset( $_GET['edit'] ) ) {
		$l = epe_get_lesson( (int) $_GET['edit'] );
		if ( $l && ( epe_is_admin() || (int) $l->created_by === $uid ) ) {
			return '<p><a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $l->level ) ) ) . '">← Back to library</a></p>' . epe_card( 'Edit lesson', epe_lesson_form( $l ) );
		}
	}
	if ( isset( $_GET['lesson'] ) ) {
		$l = epe_get_lesson( (int) $_GET['lesson'] );
		if ( $l ) {
			// 1.11.0: the lesson and its games are two tabs here too (as students see them)
			$back  = '<p><a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $l->level ) ) ) . '">← Back to library</a></p>';
			$own   = count( array_filter( epe_lesson_games( $l ), function ( $g ) { return ! empty( $g['game_type'] ); } ) );
			$sib   = array(); // the quizzes and games joined to this lesson (same rule as the lesson numbers)
			if ( ! epe_is_activity( $l ) ) {
				foreach ( epe_lesson_numbers( $l->level ) as $xid => $x ) {
					if ( (int) $x['parent'] !== (int) $l->id ) continue;
					$xl = epe_get_lesson( $xid ); if ( $xl && in_array( $xl->kind, array( 'game', 'quiz' ), true ) ) $sib[] = $xl;
				}
			}
			$ng    = $own + count( $sib );
			if ( epe_is_activity( $l ) || ! $ng ) return $back . epe_render_lesson( $l ) . epe_lesson_plan_view( $l ) . epe_lesson_pack_view( $l, false ) . epe_activity_preview( $l ) . ( epe_lesson_games( $l ) ? epe_activity_results( $l ) : '' ) . epe_recordings_card( $l->id ) . epe_lesson_release_list( $l );
			$gv    = isset( $_GET['view'] ) && 'games' === $_GET['view'];
			$give  = epe_homework_kit( $l ) ? '<a class="epe-btn epe-give-hw" href="' . esc_url( epe_tab_url( 'homework', array( 'hw_lesson' => $l->id ) ) ) . '">' . epe_icon( 'edit', 17 ) . ' Give Homework</a>' : '';
			$tabs  = '<nav class="epe-lesson-tabs" aria-label="Lesson and games">'
				. '<a class="' . ( $gv ? '' : 'is-on' ) . '" href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $l->id ) ) ) . '"' . ( $gv ? '' : ' aria-current="page"' ) . '>' . epe_icon( 'lesson', 17 ) . ' Lesson</a>'
				. '<a class="' . ( $gv ? 'is-on' : '' ) . '" href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $l->id, 'view' => 'games' ) ) ) . '"' . ( $gv ? ' aria-current="page"' : '' ) . '>' . epe_icon( 'game', 17 ) . ' Games <span class="epe-tab-n">' . (int) $ng . '</span></a></nav>' . $give;
			if ( $gv ) {
				$gh = '';
				foreach ( $sib as $x ) $gh .= '<a class="epe-gcard" href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $x->id ) ) ) . '">' . epe_game_pic_html( epe_activity_pic_type( $x ) ) . '<span class="epe-gc-skill">' . epe_icon( 'quiz' === $x->kind ? 'quiz' : 'game', 15 ) . ( 'quiz' === $x->kind ? 'Quiz' : 'Game' ) . '</span><strong>' . esc_html( trim( preg_replace( '/^' . preg_quote( epe_strip_emoji( $l->title ), '/' ) . '\s*[–:\-]\s*/u', '', epe_strip_emoji( $x->title ) ) ) ) . '</strong><span class="epe-gc-foot"><span class="epe-gc-state">' . epe_icon( 'play', 14 ) . ' Open</span></span></a>';
				return $back . $tabs . '<div class="epe-games-page"><p class="epe-kicker">Games For This Lesson</p><h2>' . esc_html( epe_lesson_short_title( $l ) ) . '</h2></div>'
					. ( $own ? epe_lesson_pack_view( $l, false, 'games' ) . epe_activity_results( $l ) : '' )
					. ( $gh ? epe_card( 'Quizzes And Games', '<div class="epe-gcards">' . $gh . '</div>' ) : '' );
			}
			return $back . $tabs . epe_render_lesson( $l ) . epe_lesson_plan_view( $l ) . epe_lesson_pack_view( $l, false, 'words' )
				. '<div class="epe-play-cta"><div><strong>Games For This Lesson</strong><span>' . (int) $ng . ' game' . ( 1 === $ng ? '' : 's' ) . ' to practise this lesson.</span></div><a class="epe-btn epe-btn-big" href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $l->id, 'view' => 'games' ) ) ) . '">' . epe_icon( 'play', 18 ) . ' Open The Games</a></div>'
				. epe_activity_preview( $l ) . epe_recordings_card( $l->id ) . epe_lesson_release_list( $l );
		}
	}

	$h = '<div class="epe-pills">';
	foreach ( $levels as $k => $lv ) {
		$h .= '<a class="epe-pill' . ( $k === $level ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'library', array( 'level' => $k ) ) ) . '">' . esc_html( $lv['label'] ) . ' <small>' . esc_html( $lv['ages'] ) . '</small></a>';
	}
	$h .= '</div>';
	$h .= epe_details( '+ Add a lesson, quiz, listening or game', epe_lesson_form() ) . ( epe_is_admin() ? epe_import_panel() : '' ) . ( 'phonics' === $level ? epe_phonics_recorder() : '' );

	if ( epe_is_admin() && isset( $_GET['rename_unit'] ) ) {
		$cur = sanitize_text_field( wp_unslash( $_GET['rename_unit'] ) );
		$f   = epe_form( 'epe_rename_unit' );
		$f  .= '<input type="hidden" name="level" value="' . esc_attr( $level ) . '"><input type="hidden" name="old_unit" value="' . esc_attr( $cur ) . '">';
		$f  .= epe_field( 'New unit name', epe_input( 'new_unit', 'Other' === $cur ? '' : $cur, 'text', 'required' ), 'Keep "Unit 3 ·" or "Week 3 –" at the start so the unit keeps its place and number. All lessons, quizzes and games in this unit move with it.' );
		$f  .= '<button class="epe-btn">Rename Unit</button> <a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $level ) ) ) . '">Cancel</a></form>';
		$h  .= epe_card( 'Rename Unit: ' . $cur, $f );
	}
	// 1.12.0: choose a class to see what it already has, so nothing is repeated.
	$for  = epe_chosen_target();
	$hist = $for ? epe_target_history( $for[0], $for[1] ) : null;
	$left = $hist && ! empty( $_GET['left'] );
	$h   .= epe_card( 'Which Class Is This For?', epe_target_picker( 'Class or student', $hist ? ' <label class="epe-check-line"><input type="checkbox" name="left" value="1"' . checked( $left, true, false ) . ' onchange="this.form.submit()"> Show only new lessons</label>' : '', array( 'left' ) )
		. '<p class="epe-muted">' . ( $hist ? 'Lessons this class already has are marked Taught, Given or Homework Given. <a href="' . esc_url( epe_tab_url( 'assigned', array( 'for' => $for[0] . ':' . $for[1] ) ) ) . '">See all assigned work</a>' : 'Choose a class to see which lessons it already has, so you do not repeat them.' ) . '</p>' );

	// 1.29.0: two parts: the lessons of the course, and the lessons that a teacher or the admin added here.
	$all   = epe_get_lessons( $level );
	$added = array_values( array_filter( $all, 'epe_lesson_added_by' ) );
	$part  = isset( $_GET['part'] ) && 'added' === $_GET['part'] ? 'added' : 'course';
	$count = function ( $list ) { return count( array_filter( $list, function ( $l ) { return ! epe_is_activity( $l ); } ) ); };
	$tab   = function ( $k, $label, $n ) use ( $part, $level, $for ) {
		$a = array( 'level' => $level, 'part' => 'added' === $k ? 'added' : null, 'for' => $for ? $for[0] . ':' . $for[1] : null, 'left' => ! empty( $_GET['left'] ) ? 1 : null );
		return '<a class="' . ( $part === $k ? 'is-on' : '' ) . '" href="' . esc_url( epe_tab_url( 'library', array_filter( $a ) ) ) . '"' . ( $part === $k ? ' aria-current="page"' : '' ) . '>' . epe_icon( 'added' === $k ? 'edit' : 'lesson', 17 ) . ' ' . $label . ' <span class="epe-tab-n">' . (int) $n . '</span></a>';
	};
	$h .= '<nav class="epe-lesson-tabs" aria-label="Parts of the library">' . $tab( 'course', 'Easy Peasy Lessons', $count( $all ) - $count( $added ) ) . $tab( 'added', 'Added by Teachers and Admin', $count( $added ) ) . '</nav>';
	$lessons = 'added' === $part ? $added : array_values( array_filter( $all, function ( $l ) { return ! epe_lesson_added_by( $l ); } ) );
	if ( 'added' === $part && ! $lessons ) return $h . epe_card( 'Added by Teachers and Admin', '<p class="epe-muted">No teacher has added a lesson to this level yet. A lesson that you add with the button above comes here, with your name.</p>' );
	if ( ! $lessons ) {
		$h .= epe_card( $levels[ $level ]['label'] . ' library', '<p class="epe-muted">No lessons yet for this level. Suggested topics: ' . esc_html( implode( ', ', $levels[ $level ]['topics'] ) ) . '.</p>' );
		return $h;
	}

	// Group by topic.
	$by = array();
	foreach ( $lessons as $l ) $by[ 'added' === $part ? 'Added by ' . epe_lesson_added_by( $l ) : ( $l->topic ? $l->topic : 'Other' ) ][] = $l;

	$targets = epe_target_options();
	$body    = epe_form( 'epe_release_lessons' );
	$num = epe_lesson_numbers( $level );
	if ( $left ) { // hide what this class already has (and the games that came with it)
		foreach ( $by as $topic => $list ) {
			$by[ $topic ] = array_values( array_filter( $list, function ( $l ) use ( $hist, $num ) {
				$p = isset( $num[ (int) $l->id ] ) ? (int) $num[ (int) $l->id ]['parent'] : 0;
				foreach ( array( (int) $l->id, $p ) as $x ) if ( $x && ( isset( $hist['given'][ $x ] ) || isset( $hist['taught'][ $x ] ) ) ) return false;
				return true;
			} ) );
			if ( ! $by[ $topic ] ) unset( $by[ $topic ] );
		}
		if ( ! $by ) $body .= '<p class="epe-muted">This class already has every lesson of this part.</p>';
	}
	uksort( $by, function ( $a, $b ) use ( $by, $num ) {
		$ua = isset( $num[ (int) $by[ $a ][0]->id ] ) ? $num[ (int) $by[ $a ][0]->id ]['unit'] : 99;
		$ub = isset( $num[ (int) $by[ $b ][0]->id ] ) ? $num[ (int) $by[ $b ][0]->id ]['unit'] : 99;
		return $ua - $ub;
	} );
	foreach ( $by as $topic => $list ) {
		usort( $list, function ( $a, $b ) use ( $num ) {
			$na = isset( $num[ (int) $a->id ] ) ? $num[ (int) $a->id ]['n'] : 0; $nb = isset( $num[ (int) $b->id ] ) ? $num[ (int) $b->id ]['n'] : 0;
			return $na - $nb ?: (int) $a->id - (int) $b->id;
		} );
		$u     = isset( $num[ (int) $list[0]->id ] ) ? $num[ (int) $list[0]->id ]['unit'] : 0;
		if ( 'added' === $part ) $body .= '<h4 class="epe-topic">' . esc_html( $topic ) . ' <small>(' . count( $list ) . ')</small></h4>';
		else $body .= '<h4 class="epe-topic"><span class="epe-unit-no">' . ( 0 === strpos( $topic, 'Week' ) ? 'Week ' : 'Unit ' ) . (int) $u . '</span> ' . esc_html( epe_strip_emoji( preg_replace( '/^(?:Unit|Week)\s*\d+\s*[·–\-:]\s*/u', '', $topic ) ) ) . ' <small>(' . count( $list ) . ')</small></h4>';
		if ( epe_is_admin() && 'added' !== $part ) $body .= epe_unit_rename_link( $level, $topic );
		$body .= '<ul class="epe-lesson-list">';
		foreach ( $list as $l ) {
			$own   = epe_is_admin() || (int) $l->created_by === $uid;
			$kind  = $l->kind ? $l->kind : 'lesson';
			$body .= '<li class="epe-li-' . esc_attr( $kind ) . '"><label><input type="checkbox" name="lessons[]" value="' . (int) $l->id . '"> <span class="epe-li-ico">' . epe_icon( 'lesson' === $kind ? 'lesson' : ( 'game' === $kind ? 'game' : 'quiz' ), 17 ) . '</span> <span class="epe-li-num">' . esc_html( preg_replace( '/^(?:Unit \d+|Added) · /', '', epe_lesson_label( $l ) ) ) . '</span> <strong>' . esc_html( epe_lesson_short_title( $l ) ) . '</strong>' . ( ! empty( $l->games ) && '[]' !== $l->games ? ' <span class="epe-badge epe-badge-active">🎮 games</span>' : '' ) . '</label>'
				. ( $l->description ? ' <span class="epe-muted">— ' . esc_html( wp_trim_words( $l->description, 14 ) ) . '</span>' : '' )
				. ( 'added' === $part ? ' <small class="epe-added-by">' . esc_html( ( $l->topic ? epe_strip_emoji( $l->topic ) . ' · ' : '' ) . 'Added ' . epe_fmt_date( substr( $l->created_at, 0, 10 ) ) ) . '</small>' : '' )
				. epe_history_badges( (int) $l->id, $hist, isset( $num[ (int) $l->id ] ) ? (int) $num[ (int) $l->id ]['parent'] : 0 )
				. ' <span class="epe-actions"><a href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $l->id ) ) ) . '">Open</a>'
				. ( $own ? ' · <a href="' . esc_url( epe_tab_url( 'library', array( 'edit' => $l->id ) ) ) . '">Edit</a>' : '' ) . '</span></li>';
		}
		$body .= '</ul>';
	}
	if ( $targets ) {
		$body .= '<div class="epe-release-bar"><strong>Release ticked lessons to</strong> ' . epe_select( 'target', $targets, $for ? $for[0] . ':' . $for[1] : '', 'Choose group or student', 'required' )
			. ' <label>from ' . epe_input( 'available_from', '', 'date' ) . '</label> <button class="epe-btn">Unlock for students</button>'
			. '<label class="epe-check-line"><input type="checkbox" name="again" value="1"> Give again (for new students, or to change the date)</label>'
			. '<small>Leave the date empty to unlock today. Lessons the class already has are skipped, unless you tick Give again.</small></div>';
	} else {
		$body .= '<p class="epe-muted">You have no groups or students yet, so lessons cannot be released.</p>';
	}
	$body .= '</form>';
	$h .= epe_card( 'added' === $part ? $levels[ $level ]['label'] . ': Added by Teachers and Admin' : $levels[ $level ]['label'] . ' library (' . count( $lessons ) . ' lessons)', $body );
	return $h;
}

/** Who a lesson has been released to (within the viewer's scope), with "lock again" buttons. */
function epe_lesson_release_list( $l ) {
	global $wpdb;
	$rows = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'releases' ) . ' WHERE lesson_id = %d ORDER BY released_at DESC', $l->id ) ) as $r ) {
		if ( ! epe_can_target( $r->target_type, $r->target_id ) ) continue;
		$rows[] = array(
			esc_html( epe_target_label( $r->target_type, $r->target_id ) ),
			esc_html( $r->available_from ? epe_fmt_date( $r->available_from ) : epe_fmt_date( $r->released_at ) ),
			epe_button_form( 'epe_unrelease', array( 'release_id' => $r->id ), 'Lock again', 'Lock this lesson again for these students?' ),
		);
	}
	return epe_card( 'Released to', epe_table_html( array( 'Who', 'Available from', '' ), $rows, 'Not released to anyone yet. Tick it in the library to release it.' ) );
}

function epe_video_embed( $url ) {
	if ( ! $url ) return '';
	$embed = wp_oembed_get( $url, array( 'width' => 720 ) );
	if ( $embed ) return '<div class="epe-video">' . $embed . '</div>';
	return '<p><a class="epe-btn" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">▶ Watch the video</a></p>';
}

function epe_file_embed( $url, $name ) {
	$ext = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
	if ( in_array( $ext, array( 'jpg', 'jpeg', 'png', 'gif', 'webp' ), true ) ) return '<p><img class="epe-img" src="' . esc_url( $url ) . '" alt="' . esc_attr( $name ) . '"></p>';
	if ( in_array( $ext, array( 'mp3', 'm4a', 'wav', 'ogg' ), true ) ) return '<audio controls preload="none" src="' . esc_url( $url ) . '"></audio>';
	if ( in_array( $ext, array( 'mp4', 'mov', 'webm', '3gp' ), true ) ) return '<video controls preload="metadata" playsinline src="' . esc_url( $url ) . '"></video>';
	if ( in_array( $ext, array( 'html', 'htm' ), true ) ) return '<iframe class="epe-html-lesson" sandbox="allow-scripts allow-forms allow-popups" src="' . esc_url( $url ) . '"></iframe>';
	if ( 'pdf' === $ext ) return '<iframe class="epe-pdf" src="' . esc_url( $url ) . '"></iframe><p><a href="' . esc_url( $url ) . '" target="_blank">Open PDF in a new tab</a></p>';
	return '<p><a class="epe-btn epe-btn-light" href="' . esc_url( $url ) . '">⬇ Download ' . esc_html( $name ) . '</a></p>';
}

function epe_render_lesson( $l ) {
	$h  = '<article class="epe-lessonx">' . epe_lesson_hero( $l );
	$h .= epe_video_embed( $l->video_url );
	$h .= $l->content ? '<div class="epe-content epe-lesson-body">' . epe_accent_add( epe_format_lesson_html( wp_kses( wpautop( $l->content ), epe_lesson_kses() ) ), (string) $l->content, (string) $l->level ) . '</div>' : '';
	$h .= $l->file_path ? epe_file_embed( epe_file_url( 'lesson', $l->id ), $l->file_name ) : '';
	if ( ! empty( $l->image_credit ) ) $h .= '<p class="epe-credit">Photo: ' . esc_html( $l->image_credit ) . '</p>';
	return $h . '</article>';
}

function epe_view_homework_staff() {
	global $wpdb;
	$uid     = get_current_user_id();
	$targets = epe_target_options();

	$pre   = isset( $_GET['hw_lesson'] ) ? epe_get_lesson( (int) $_GET['hw_lesson'] ) : null;
	// 1.12.0: homework that was stopped because the class already had it comes back filled in.
	$dk    = 'epe_hw_draft_' . $uid;
	$draft = get_transient( $dk );
	if ( $draft ) delete_transient( $dk );
	$val   = function ( $k, $d = '' ) use ( $draft ) { return $draft && isset( $draft[ $k ] ) ? $draft[ $k ] : $d; };
	$pplan = $pre && ! empty( $pre->plan ) ? json_decode( $pre->plan, true ) : array();
	$form  = epe_form( 'epe_add_homework' ) . '<div class="epe-grid2">';
	$form .= epe_field( 'Assign to', epe_select( 'target', $targets, $val( 'target', isset( $_GET['target'] ) ? sanitize_text_field( wp_unslash( $_GET['target'] ) ) : '' ), 'Choose group or student', 'required' ), 'A group assignment goes to every student in that group.' );
	$form .= epe_field( 'Type', epe_select( 'hw_type', array( 'written' => 'Written (text, PDF or photo)', 'audio' => 'Voice recording', 'video' => 'Video (record or upload)' ), $val( 'hw_type', 'written' ) ) );
	$form .= epe_field( 'Title', epe_input( 'title', $val( 'title', $pre ? 'Homework: ' . $pre->title : '' ), 'text', 'required placeholder="e.g. Say the colours you can see at home"' ) );
	$form .= epe_field( 'Due date', epe_input( 'due_date', $val( 'due_date' ), 'date' ) );
	$lessons = array();
	foreach ( epe_get_lessons() as $l ) $lessons[ $l->id ] = epe_level_label( $l->level ) . ' — ' . $l->title;
	$form .= epe_field( 'Related lesson (optional)', epe_select( 'lesson_id', $lessons, $val( 'lesson_id', $pre ? $pre->id : '' ), 'None' ), 'Choose the lesson, so the LMS can warn you if this class already had homework for it.' );
	$form .= '</div>' . epe_field( 'Instructions', '<textarea name="instructions" rows="3">' . esc_textarea( $val( 'instructions', ! empty( $pplan['homework'] ) ? ucfirst( $pplan['homework'] ) : '' ) ) . '</textarea>' )
		. ( $draft ? '<label class="epe-check-line"><input type="checkbox" name="again" value="1"> Give again (this class already had it)</label>' : '' ) . '<button class="epe-btn">Assign homework</button></form>';
	$h = '';
	if ( ! $targets ) $h = '<p class="epe-muted">You need a group or student before you can assign homework.</p>';
	else {
		// 1.25.0: ready homework from the lesson first; writing your own is still possible.
		$kit = $pre ? epe_homework_kit_form( $pre, isset( $_GET['target'] ) ? sanitize_text_field( wp_unslash( $_GET['target'] ) ) : '' ) : '';
		$h  .= $kit ? '<p><a href="' . esc_url( epe_tab_url( 'homework' ) ) . '">← Another lesson</a></p>' . epe_card( 'Ready Homework: ' . epe_lesson_short_title( $pre ), $kit ) : epe_card( 'Ready Homework', '<p>Every lesson has its homework ready. Choose the class and the lesson, tick, and press Give.</p>' . epe_homework_chooser() );
		$h  .= epe_details( '+ Write your own homework', $form, $draft || ( $pre && ! $kit ) );
	}

	$t    = epe_table( 'homework' );
	$list = epe_is_admin() ? $wpdb->get_results( "SELECT * FROM $t ORDER BY created_at DESC LIMIT 200" ) : $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE created_by = %d ORDER BY created_at DESC LIMIT 200", $uid ) );
	$rows = array();
	foreach ( $list as $hw ) {
		$ids  = epe_homework_student_ids( $hw );
		$subs = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'submissions' ) . ' WHERE homework_id = %d', $hw->id ) );
		$rows[] = array(
			'<strong>' . esc_html( $hw->title ) . '</strong><br><small>' . epe_hw_type_html( $hw->hw_type ) . '</small>',
			esc_html( epe_target_label( $hw->target_type, $hw->target_id ) ),
			esc_html( epe_fmt_date( $hw->due_date ) ),
			'<a href="' . esc_url( epe_tab_url( 'review', array( 'hw' => $hw->id ) ) ) . '">' . (int) $subs . ' / ' . count( $ids ) . ' submitted</a>',
			epe_button_form( 'epe_delete_homework', array( 'homework_id' => $hw->id ), 'Delete', 'Delete this homework and all its submissions?' ),
		);
	}
	$h .= '<p><a href="' . esc_url( epe_tab_url( 'assigned' ) ) . '">See the homework and lessons of each class in Assigned Work</a></p>';
	return $h . epe_card( 'Assigned homework', epe_table_html( array( 'Homework', 'Assigned to', 'Due', 'Submissions', '' ), $rows, 'No homework assigned yet.' ) );
}

function epe_submission_answer( $s ) {
	$h = $s->answer_text ? '<div class="epe-answer">' . nl2br( esc_html( $s->answer_text ) ) . '</div>' : '';
	// A voice recording can be .webm like a video: show the sound player for it.
	if ( $s->file_path && preg_match( '/^my-voice\.(webm|m4a|ogg)$/', (string) $s->file_name ) ) $h .= '<audio controls preload="none" src="' . esc_url( epe_file_url( 'submission', $s->id ) ) . '"></audio>';
	elseif ( $s->file_path ) $h .= epe_file_embed( epe_file_url( 'submission', $s->id ), $s->file_name );
	return $h;
}

function epe_feedback_block( $s ) {
	if ( 'reviewed' !== $s->status ) return '';
	$h  = '<div class="epe-feedback"><strong>' . ( $s->reviewed_by ? 'Teacher feedback' : 'Your Result' ) . '</strong>' . ( $s->grade ? ' <span class="epe-badge epe-badge-active">' . esc_html( $s->grade ) . '</span>' : '' );
	$h .= $s->feedback ? '<p>' . nl2br( esc_html( $s->feedback ) ) . '</p>' : '';
	if ( $s->feedback_file_path ) $h .= epe_file_embed( epe_file_url( 'feedback', $s->id ), $s->feedback_file_name );
	$h .= '<small>' . esc_html( ( $s->reviewed_by ? epe_name( $s->reviewed_by ) : 'Checked by the LMS' ) . ' · ' . epe_fmt_date( $s->reviewed_at ) ) . '</small></div>';
	return $h;
}

function epe_view_review() {
	global $wpdb;
	$hw_filter = isset( $_GET['hw'] ) ? (int) $_GET['hw'] : 0;
	$show      = isset( $_GET['show'] ) && 'reviewed' === $_GET['show'] ? 'reviewed' : 'submitted';
	$sql       = 'SELECT s.* FROM ' . epe_table( 'submissions' ) . ' s JOIN ' . epe_table( 'homework' ) . ' h ON h.id = s.homework_id WHERE s.status = %s';
	$args      = array( $show );
	if ( $hw_filter ) { $sql .= ' AND s.homework_id = %d'; $args[] = $hw_filter; }
	$sql .= ' ORDER BY s.submitted_at ' . ( 'submitted' === $show ? 'ASC' : 'DESC' ) . ' LIMIT 100';
	$subs = $wpdb->get_results( $wpdb->prepare( $sql, $args ) );

	$h  = '<div class="epe-pills">';
	$h .= '<a class="epe-pill' . ( 'submitted' === $show ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'review', array_filter( array( 'hw' => $hw_filter ) ) ) ) . '">Waiting for review</a>';
	$h .= '<a class="epe-pill' . ( 'reviewed' === $show ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'review', array_filter( array( 'hw' => $hw_filter, 'show' => 'reviewed' ) ) ) ) . '">Reviewed</a></div>';
	if ( $hw_filter && ( $hw = epe_get_homework( $hw_filter ) ) && epe_can_manage_homework( $hw ) ) {
		$missing = array();
		foreach ( epe_homework_student_ids( $hw ) as $sid ) {
			if ( ! $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'submissions' ) . ' WHERE homework_id = %d AND student_id = %d', $hw->id, $sid ) ) ) $missing[] = epe_name( $sid );
		}
		$h .= '<p>Showing: <strong>' . esc_html( $hw->title ) . '</strong> · <a href="' . esc_url( epe_tab_url( 'review' ) ) . '">show all</a></p>';
		if ( $missing ) $h .= '<p class="epe-muted">Not submitted yet: ' . esc_html( implode( ', ', $missing ) ) . '</p>';
	}

	$shown = 0;
	foreach ( $subs as $s ) {
		$hw = epe_get_homework( $s->homework_id );
		if ( ! epe_can_manage_homework( $hw ) ) continue;
		$shown++;
		$body  = '<p class="epe-kicker">' . epe_hw_type_html( $hw->hw_type ) . ' · ' . esc_html( $hw->title ) . ' · submitted ' . esc_html( epe_fmt_date( $s->submitted_at ) ) . '</p>';
		$body .= epe_submission_answer( $s );
		if ( 'reviewed' === $s->status ) $body .= epe_feedback_block( $s );
		$form  = epe_form( 'epe_review', true ) . '<input type="hidden" name="submission_id" value="' . (int) $s->id . '">';
		$form .= epe_field( 'Written remarks', '<textarea name="feedback" rows="3">' . esc_textarea( (string) $s->feedback ) . '</textarea>' );
		$form .= '<div class="epe-grid2">' . epe_field( 'Grade / stars', epe_input( 'grade', $s->grade, 'text', 'placeholder="e.g. 3 stars, A or 9/10"' ) );
		$form .= epe_field( 'Video or audio feedback (optional)', '<input type="file" name="feedback_file" accept="video/*,audio/*" capture="user">' ) . '</div>';
		$form .= '<button class="epe-btn">' . ( 'reviewed' === $s->status ? 'Update feedback' : 'Send feedback' ) . '</button></form>';
		$body .= 'reviewed' === $s->status ? epe_details( 'Edit feedback', $form ) : $form;
		$h    .= epe_card( epe_name( $s->student_id ), $body );
	}
	if ( ! $shown ) $h .= epe_card( '', '<p class="epe-muted">' . ( 'submitted' === $show ? 'No homework is waiting for review. 🎉' : 'Nothing reviewed yet.' ) . '</p>' );
	return $h;
}

/** Complete history of one student (admin, teacher, parent). */
function epe_view_student_detail( $sid, $editable = false ) {
	if ( ! epe_can_view_student( $sid ) ) return epe_card( '', '<p>You do not have access to this student.</p>' );
	$u     = get_userdata( $sid );
	$m     = epe_student_meta( $sid );
	$state = epe_student_state( $sid );
	$sum   = epe_student_summary( $sid );

	$h  = '<div class="epe-profile"><div class="epe-avatar">' . esc_html( mb_strtoupper( mb_substr( $u->display_name, 0, 1 ) ) ) . '</div><div><h2>' . esc_html( $u->display_name ) . ' ' . epe_state_badge( $state ) . '</h2>';
	$h .= '<p class="epe-muted">' . esc_html( epe_level_label( $m['level'] ) ) . ' · Access ' . esc_html( epe_fmt_date( $m['start'] ) . ' → ' . epe_fmt_date( $m['expiry'] ) ) . ( epe_is_staff() ? ' · Username: ' . esc_html( $u->user_login ) : '' ) . '</p>';
	$groups = array_map( 'epe_group_label', epe_student_groups( $sid ) );
	$h .= $groups ? '<p class="epe-muted">Groups: ' . esc_html( implode( ', ', $groups ) ) . '</p>' : '';
	$det = epe_is_staff() ? get_user_meta( $sid, 'epe_details', true ) : array();
	// 1.20.0: teachers do not see the family's names, phone numbers or email.
	if ( is_array( $det ) && ! epe_is_admin() ) $det = array_intersect_key( $det, array( 'Age' => 1, 'Job / study' => 1 ) );
	if ( is_array( $det ) && $det ) {
		$bits = array();
		foreach ( $det as $k => $v ) $bits[] = esc_html( $k ) . ': <strong>' . esc_html( $v ) . '</strong>';
		$h .= '<p class="epe-muted">📝 ' . implode( ' · ', $bits ) . '</p>';
	}
	if ( epe_is_admin() ) {
		foreach ( epe_student_parent_ids( $sid ) as $pid ) {
			$sg = get_user_meta( $pid, 'epe_signup', true );
			if ( is_array( $sg ) ) { $h .= '<p class="epe-muted">💳 Fee: ' . esc_html( $sg['mode'] . ( $sg['bank'] ? ' · ' . $sg['bank'] : '' ) . ' · paid by ' . $sg['holder'] . ' · ' . $sg['months'] . ' month' . ( $sg['months'] > 1 ? 's' : '' ) . ' · ' . epe_fmt_date( $sg['time'] ) ) . ( empty( $sg['file'] ) ? ' · No fee proof yet' : ' · <a target="_blank" href="' . esc_url( epe_file_url( 'fee', $pid ) ) . '">' . ( preg_match( '/\.pdf$/i', $sg['file'] ) ? '📄 Fee PDF' : '📸 Fee screenshot' ) . '</a>' ) . '</p>'; break; }
		}
	}
	$h .= '</div></div>';

	$h .= '<div class="epe-stats">' . epe_stat( $sum['completed'] . '/' . $sum['released_count'], 'Lessons completed', 'purple' )
		. epe_stat( $sum['submitted'], 'Homework submitted', 'pink' ) . epe_stat( $sum['pending'], 'Homework pending', 'orange' )
		. epe_stat( $sum['pct'] . '%', 'Overall progress', 'green' ) . '</div>';

	if ( $editable ) $h .= epe_admin_student_edit_form( $sid );

	$h .= epe_mr_block( $sid ) . epe_skills_report_html( $sid ) . epe_learning_report_html( $sid ) . ( empty( $GLOBALS['epe_sc_shown'] ) ? epe_scorecard_html( $sid, true ) : '' ) . epe_class_report_html( $sid );

	// Lessons.
	$done = epe_completed_lesson_ids( $sid );
	$rows = array();
	$today = epe_today();
	foreach ( epe_student_releases( $sid ) as $l ) {
		$status = in_array( (int) $l->id, $done, true ) ? '✅ Completed' : ( $l->available_from && $l->available_from > $today ? '🔒 Opens ' . epe_fmt_date( $l->available_from ) : '📖 Available' );
		$rows[] = array( epe_kind_icon( $l->kind ) . ' ' . esc_html( $l->title ), esc_html( epe_level_label( $l->level ) . ( $l->topic ? ' · ' . $l->topic : '' ) ), esc_html( $status ) );
	}
	$h .= epe_card( 'Lessons', epe_table_html( array( 'Lesson', 'Level / topic', 'Status' ), $rows, 'No lessons released yet.' ) );

	// Homework.
	$body = '';
	foreach ( epe_student_homework( $sid ) as $hw ) {
		$s = $hw->sub_id ? epe_get_submission( $hw->sub_id ) : null;
		$label = $s ? ( 'reviewed' === $s->status ? '✅ Reviewed' : '📨 Submitted ' . epe_fmt_date( $s->submitted_at ) ) : '⏳ Pending' . ( $hw->due_date ? ' · due ' . epe_fmt_date( $hw->due_date ) : '' );
		$inner = $s ? epe_submission_answer( $s ) . epe_feedback_block( $s ) : '<p class="epe-muted">Not submitted yet.</p>';
		$body .= epe_details( ( 'video' === $hw->hw_type ? '🎥 ' : ( 'audio' === $hw->hw_type ? '🎤 ' : ( 'games' === $hw->hw_type ? '🎮 ' : '✏️ ' ) ) ) . $hw->title . ' — ' . $label, $inner );
	}
	$h .= epe_card( 'Homework & feedback', $body ? $body : '<p class="epe-muted">No homework assigned yet.</p>' );
	$h .= epe_recordings_card( 0, $sid );
	return $h;
}


/** Unit dropdown for the lesson form: the units of every level, grouped by level. */
function epe_unit_select( $l = null ) {
	global $wpdb;
	$cur  = $l ? (string) $l->topic : '';
	$want = $l ? $l->level : ( isset( $_GET['level'] ) ? sanitize_key( $_GET['level'] ) : '' );
	$h    = '<select name="topic">';
	$h   .= '<option value="">' . esc_html( $cur || $l ? 'No unit (Other)' : 'Choose unit' ) . '</option>';
	$found = false;
	$levels = epe_levels();
	if ( $want && isset( $levels[ $want ] ) ) $levels = array( $want => $levels[ $want ] ) + $levels;
	foreach ( $levels as $k => $lv ) {
		$units = $lv['topics'];
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT topic FROM ' . epe_table( 'lessons' ) . " WHERE level = %s AND topic <> ''", $k ) ) as $t ) $units[] = $t;
		$units = array_values( array_unique( $units ) );
		usort( $units, function ( $a, $b ) {
			$na = preg_match( '/^(?:Unit|Week)\s*(\d+)/u', $a, $m ) ? (int) $m[1] : 999;
			$nb = preg_match( '/^(?:Unit|Week)\s*(\d+)/u', $b, $m ) ? (int) $m[1] : 999;
			return $na - $nb;
		} );
		$h .= '<optgroup label="' . esc_attr( $lv['label'] ) . '">';
		foreach ( $units as $t ) {
			$sel = ( ! $found && $t === $cur && ( ! $l || $k === $l->level ) );
			if ( $sel ) $found = true;
			$h .= '<option value="' . esc_attr( $t ) . '"' . ( $sel ? ' selected' : '' ) . '>' . esc_html( epe_strip_emoji( $t ) ) . '</option>';
		}
		$h .= '</optgroup>';
	}
	if ( $cur && ! $found ) $h .= '<option value="' . esc_attr( $cur ) . '" selected>' . esc_html( $cur ) . '</option>';
	return $h . '</select>';
}

/** Small "Rename Unit" link under a unit heading in the library. */
function epe_unit_rename_link( $level, $topic ) {
	return '<p class="epe-unit-tools"><a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $level, 'rename_unit' => $topic ) ) ) . '">Rename Unit</a></p>';
}
