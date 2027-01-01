<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_student_access_notice( $state ) {
	$msgs = array(
		'expired'     => 'Your course access has ended. You can still see your old homework, feedback and progress. Please contact Easy Peasy English to renew.',
		'not-started' => 'Your course has not started yet. Your lessons will appear here from your start date.',
		'suspended'   => 'Your account is paused. Please contact Easy Peasy English.',
		'archived'    => 'Your course is finished. You can still see your old homework, feedback and progress.',
		'pending'     => 'Thank you for registering! We are checking your fee. Your lessons open as soon as it is confirmed — usually the same day.',
	);
	return isset( $msgs[ $state ] ) ? '<div class="epe-notice epe-notice-warn">🔒 ' . esc_html( $msgs[ $state ] ) . '</div>' : '';
}

function epe_view_student_home() {
	$sid    = get_current_user_id();
	$state  = epe_student_state( $sid );
	$active = 'active' === $state;
	$sum    = epe_student_summary( $sid );
	$h      = epe_student_access_notice( $state );
	if ( $active ) $h .= epe_room_banner( epe_student_groups( $sid ) ) . epe_live_class_banner( epe_student_groups( $sid ) );

	$h .= '<div class="epe-hero"><div><p class="epe-kicker">' . esc_html( epe_level_label( get_user_meta( $sid, 'epe_level', true ) ) ) . '</p><h2>Hello, ' . esc_html( wp_get_current_user()->display_name ) . '! 👋</h2><p>Let’s learn and have fun today.</p></div>' . epe_progress_bar( $sum['pct'] ) . '</div>';
	$h .= '<div class="epe-stats">' . epe_stat( $sum['completed'] . '/' . $sum['released_count'], 'Lessons done', 'purple' ) . epe_stat( $sum['pending'], 'Homework to do', 'orange' ) . epe_stat( $sum['reviewed'], 'Feedback received', 'green' ) . '</div>';

	$h .= epe_scorecard_html( $sid, false );
	if ( $active ) {
		$cls = '';
		foreach ( epe_student_groups( $sid ) as $g ) if ( 'active' === $g->status ) $cls .= epe_class_card( $g );
		$h .= epe_card( 'My classes', $cls ? $cls : '<p class="epe-muted">You are not in a class yet.</p>' );
		$h .= epe_room_student_recordings( $sid );

		$done = epe_completed_lesson_ids( $sid );
		$next = array();
		foreach ( epe_student_available_lessons( $sid ) as $l ) if ( ! in_array( (int) $l->id, $done, true ) ) $next[] = '<li><a href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $l->id ) ) ) . '">📖 ' . esc_html( $l->title ) . '</a></li>';
		$h .= epe_card( 'Next lessons', $next ? '<ul class="epe-link-list">' . implode( '', array_slice( $next, 0, 5 ) ) . '</ul>' : '<p class="epe-muted">You have finished all your lessons. 🎉</p>' );

		$todo = array();
		foreach ( epe_student_homework( $sid ) as $hw ) if ( ! $hw->sub_id ) $todo[] = '<li><a href="' . esc_url( epe_tab_url( 'homework', array( 'hw' => $hw->id ) ) ) . '">' . ( 'video' === $hw->hw_type ? '🎥 ' : ( 'audio' === $hw->hw_type ? '🎤 ' : ( 'games' === $hw->hw_type ? '🎮 ' : '✏️ ' ) ) ) . esc_html( $hw->title ) . '</a>' . ( $hw->due_date ? ' <small>due ' . esc_html( epe_fmt_date( $hw->due_date ) ) . '</small>' : '' ) . '</li>';
		$h .= epe_card( 'Homework to do', $todo ? '<ul class="epe-link-list">' . implode( '', $todo ) . '</ul>' : '<p class="epe-muted">No homework waiting. ✅</p>' );
	}
	return $h;
}

function epe_view_student_lessons() {
	$sid    = get_current_user_id();
	$state  = epe_student_state( $sid );
	if ( 'active' !== $state ) return epe_student_access_notice( $state );
	$done   = epe_completed_lesson_ids( $sid );

	if ( isset( $_GET['lesson'] ) ) {
		$lid = (int) $_GET['lesson'];
		if ( ! epe_lesson_released_to( $lid, $sid ) ) return epe_card( '', '<p>🔒 This lesson is locked. Your teacher will open it soon.</p>' );
		$l  = epe_get_lesson( $lid );
		$back = '<p><a href="' . esc_url( epe_tab_url( 'lessons' ) ) . '">← My lessons</a></p>';
		if ( epe_is_activity( $l ) ) return $back . epe_render_lesson( $l ) . epe_activity_student( $l, $sid );
		// 1.10.0: the lesson and its games are two pages. The lesson has its own small practice; the games page has many games.
		$serials = epe_student_serials( $sid );
		$unit    = isset( $serials[ $lid ] ) ? $serials[ $lid ]['unit'] : null;
		$more    = array();
		$mine    = array(); // the quizzes and games that belong to this lesson
		if ( null !== $unit ) {
			$all = epe_student_games( $sid );
			foreach ( isset( $all[ $unit ] ) ? $all[ $unit ] : array() as $g ) if ( (int) $g['lid'] !== $lid ) { if ( (int) $g['par'] === $lid ) $mine[] = $g; else $more[] = $g; }
		}
		$own   = count( array_filter( epe_lesson_games( $l ), function ( $g ) { return ! empty( $g['game_type'] ); } ) );
		$total = $own + count( $mine );
		$games_view = isset( $_GET['view'] ) && 'games' === $_GET['view'];
		$tabs  = '<nav class="epe-lesson-tabs" aria-label="Lesson and games">'
			. '<a class="' . ( $games_view ? '' : 'is-on' ) . '" href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $lid ) ) ) . '"' . ( $games_view ? '' : ' aria-current="page"' ) . '>' . epe_icon( 'lesson', 17 ) . ' Lesson</a>'
			. '<a class="' . ( $games_view ? 'is-on' : '' ) . '" href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $lid, 'view' => 'games' ) ) ) . '"' . ( $games_view ? ' aria-current="page"' : '' ) . '>' . epe_icon( 'game', 17 ) . ' Games <span class="epe-tab-n">' . (int) $total . '</span></a></nav>';
		if ( $games_view ) {
			$h  = $back . $tabs . '<div class="epe-games-page"><p class="epe-kicker">Games For This Lesson</p><h2>' . esc_html( epe_lesson_short_title( $l ) ) . '</h2>'
				. '<p class="epe-muted">Play every game. Your best mark in each game goes to your skills report, and your parents can see it.</p></div>';
			$h .= epe_lesson_pack_view( $l, true, 'games' );
			if ( $mine ) $h .= '<div class="epe-gcards">' . implode( '', array_map( 'epe_game_card_html', $mine ) ) . '</div>';
			if ( $more ) {
				$gh = '';
				foreach ( $more as $g ) $gh .= epe_game_card_html( $g );
				$h .= epe_details( 'More Games From This Unit', '<div class="epe-gcards">' . $gh . '</div>', ! $total );
			}
			if ( ! $total ) $h .= epe_card( '', '<p class="epe-muted">Games for this lesson are coming soon.</p>' );
			return $h;
		}
		$h  = $back . $tabs . epe_render_lesson( $l ) . epe_lesson_pack_view( $l, false, 'words' );
		if ( $total ) $h .= '<div class="epe-play-cta"><div><strong>Now Play The Games</strong><span>' . (int) $total . ' game' . ( 1 === $total ? '' : 's' ) . ' to practise this lesson. Your marks go to your report.</span></div>'
			. '<a class="epe-btn epe-btn-big" href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $lid, 'view' => 'games' ) ) ) . '">' . epe_icon( 'play', 18 ) . ' Play The Games</a></div>';
		$h .= in_array( $lid, $done, true )
			? '<p class="epe-done">✅ You completed this lesson.</p>'
			: epe_button_form( 'epe_complete_lesson', array( 'lesson_id' => $lid ), '✅ I finished this lesson', '', 'epe-btn epe-btn-big' );
		return $h;
	}

	$today  = epe_today();
	$units  = array();
	foreach ( epe_student_serials( $sid ) as $lid => $x ) {
		if ( ! isset( $units[ $x['unit'] ] ) ) $units[ $x['unit'] ] = array( 'name' => $x['unit_name'], 'level' => $x['level'], 'lessons' => array() );
		if ( 'lesson' === $x['kind'] ) $units[ $x['unit'] ]['lessons'][] = $x;
	}
	// 1.25.0: only lessons here; all games have their own page.
	$ngames = array_sum( array_map( 'count', epe_student_games( $sid ) ) );
	$out = '';
	foreach ( $units as $u => $unit ) {
		$items = '';
		foreach ( $unit['lessons'] as $x ) {
			$l       = $x['lesson'];
			$locked  = $l->available_from && $l->available_from > $today;
			$is_done = in_array( (int) $l->id, $done, true );
			$cls     = $locked ? 'is-locked' : ( $is_done ? 'is-done' : 'is-open' );
			$tag     = $locked ? epe_icon( 'lock', 15 ) . esc_html( 'Opens ' . epe_fmt_date( $l->available_from ) ) : ( $is_done ? epe_icon( 'check', 15 ) . 'Completed' : epe_icon( 'play', 15 ) . 'Start' );
			$img     = epe_lesson_image( $l );
			$inner   = '<span class="epe-tile-img"' . ( $img ? ' style="background-image:url(' . esc_url( $img ) . ')"' : '' ) . '>' . ( $img ? '' : epe_icon( 'lesson', 34 ) ) . '</span>'
				. '<span class="epe-tile-body"><span class="epe-tile-num">Lesson ' . (int) $x['n'] . '</span>'
				. '<strong>' . esc_html( epe_lesson_short_title( $l ) ) . '</strong>'
				. ( epe_lesson_added_by( $l ) ? '<small class="epe-added-by">' . esc_html( 'Added by ' . epe_lesson_added_by( $l ) ) . '</small>' : '' )
				. '<span class="epe-tag">' . $tag . '</span></span>';
			$items  .= $locked ? '<div class="epe-lesson-tile ' . $cls . '">' . $inner . '</div>' : '<a class="epe-lesson-tile ' . $cls . '" href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $l->id ) ) ) . '">' . $inner . '</a>';
		}
		$out .= '<div class="epe-unit"><div class="epe-unit-head">' . epe_student_unit_head( $u, $unit['name'] ) . '<small>' . esc_html( epe_level_label( $unit['level'] ) ) . '</small></div>'
			. ( $items ? '<div class="epe-tiles">' . $items . '</div>' : '' )
			. '</div>';
	}
	if ( $out ) $out = '<div class="epe-path">' . $out . '</div>';
	$cta = $ngames ? '<div class="epe-play-cta"><img src="' . esc_url( epe_game_pic( '' ) ) . '" alt="" width="64" height="64"><div><strong>Your Games Room</strong><span>' . (int) $ngames . ' quizzes and games for your lessons are on their own page.</span></div><a class="epe-btn epe-btn-big" href="' . esc_url( epe_tab_url( 'practice' ) ) . '">' . epe_icon( 'play', 18 ) . ' Open The Games</a></div>' : '';
	return $cta . epe_card( 'My learning journey', $out ? $out : '<p class="epe-muted">Your teacher has not opened any lessons yet.</p>' );
}

function epe_view_student_homework() {
	$sid    = get_current_user_id();
	$state  = epe_student_state( $sid );
	$active = 'active' === $state;
	$h      = epe_student_access_notice( $state );
	$focus  = isset( $_GET['hw'] ) ? (int) $_GET['hw'] : 0;
	$list   = epe_student_homework( $sid );
	if ( ! $list ) return $h . epe_card( '', '<p class="epe-muted">No homework yet.</p>' );

	foreach ( $list as $hw ) {
		$s     = $hw->sub_id ? epe_get_submission( $hw->sub_id ) : null;
		$video = 'video' === $hw->hw_type;
		$body  = '<p class="epe-kicker">' . epe_hw_type_html( $hw->hw_type ) . ( $hw->due_date ? ' · due ' . esc_html( epe_fmt_date( $hw->due_date ) ) : '' ) . '</p>';
		$body .= $hw->instructions ? '<div class="epe-hw-text">' . epe_hw_text_html( $hw->instructions ) . '</div>' : '';
		$play  = 'games' === $hw->hw_type;
		if ( $play && $active ) $body .= epe_hw_games_box( $hw, $sid );
		if ( ! $play && $hw->lesson_id && $active && epe_lesson_released_to( $hw->lesson_id, $sid ) ) {
			$body .= '<p><a href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $hw->lesson_id ) ) ) . '">📖 Open the lesson</a></p>';
		}
		if ( $s ) {
			$body .= '<div class="epe-submitted"><strong>Your answer</strong> <small>sent ' . esc_html( epe_fmt_date( $s->submitted_at ) ) . '</small>' . epe_submission_answer( $s ) . '</div>';
			$body .= epe_feedback_block( $s );
			if ( 'reviewed' !== $s->status ) $body .= '<p class="epe-muted">⏳ Waiting for your teacher.</p>';
		}
		if ( ! $play && $active && ( ! $s || 'reviewed' !== $s->status ) ) {
			$form  = epe_form( 'epe_submit_homework', true ) . '<input type="hidden" name="homework_id" value="' . (int) $hw->id . '">';
			if ( $video ) {
				$form .= epe_field( 'Record or choose your video', '<input type="file" name="answer_file" accept="video/*" capture="user">', 'On a phone this opens the camera. Max size: ' . size_format( wp_max_upload_size() ) . '.' );
				$form .= epe_field( 'Message (optional)', '<textarea name="answer_text" rows="2"></textarea>' );
			} elseif ( 'audio' === $hw->hw_type ) {
				$form .= epe_hw_voice_field() . epe_field( 'Message (optional)', '<textarea name="answer_text" rows="2"></textarea>' );
			} else {
				$form .= epe_field( 'Your answer', '<textarea name="answer_text" rows="4"></textarea>' );
				$form .= epe_field( 'Attach a photo or PDF (optional)', '<input type="file" name="answer_file" accept="image/*,application/pdf,.doc,.docx">' );
			}
			$form .= '<button class="epe-btn epe-btn-big" onclick="this.disabled=true;this.textContent=\'Sending…\';this.form.submit();">' . ( $s ? 'Send again' : 'Send to teacher' ) . '</button></form>';
			$body .= $s ? epe_details( 'Change my answer', $form ) : $form;
		}
		$status = $s ? ( 'reviewed' === $s->status ? 'reviewed' : 'submitted' ) : 'pending';
		$h     .= '<div id="hw-' . (int) $hw->id . '"' . ( $focus === (int) $hw->id ? ' class="epe-focus"' : '' ) . '>' . epe_card( $hw->title . ' — ' . array( 'pending' => 'To do', 'submitted' => 'Sent', 'reviewed' => 'Feedback ready' )[ $status ], $body ) . '</div>';
	}
	return $h;
}

function epe_view_student_feedback() {
	$sid = get_current_user_id();
	$h   = '';
	foreach ( epe_student_homework( $sid ) as $hw ) {
		if ( 'reviewed' !== $hw->sub_status ) continue;
		$s  = epe_get_submission( $hw->sub_id );
		$h .= epe_card( $hw->title, epe_feedback_block( $s ) );
	}
	return $h ? $h : epe_card( '', '<p class="epe-muted">No feedback yet. When your teacher checks your homework, it will appear here.</p>' );
}

function epe_view_student_progress() {
	$GLOBALS['epe_sc_shown'] = true;
	return epe_scorecard_html( get_current_user_id(), true ) . epe_view_student_detail( get_current_user_id() );
}
