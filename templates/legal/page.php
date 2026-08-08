<?php
/**
 * Legal page — card-based layout.
 *
 * @package PanelShop
 * @var string                              $page_type terms|returns
 * @var string                              $title
 * @var string                              $intro
 * @var string                              $updated
 * @var array<int, array{title: string, body: string}> $sections
 * @var string                              $shop_url
 */

defined( 'ABSPATH' ) || exit;

$is_terms = 'terms' === $page_type;
?>
<div id="panelshop-legal" class="panelshop-legal ps-page-shell" dir="rtl">
	<div class="ps-legal-container">
		<header class="ps-legal-header">
			<div class="ps-legal-header-icon" aria-hidden="true">
				<?php if ( $is_terms ) : ?>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
				<?php else : ?>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
				<?php endif; ?>
			</div>
			<div class="ps-legal-header-text">
				<h1 class="ps-legal-title"><?php echo esc_html( $title ); ?></h1>
				<?php if ( $intro ) : ?>
					<p class="ps-legal-intro"><?php echo esc_html( $intro ); ?></p>
				<?php endif; ?>
				<?php if ( $updated ) : ?>
					<p class="ps-legal-updated"><?php echo esc_html( sprintf( __( 'آخرین بروزرسانی: %s', 'panelshop' ), $updated ) ); ?></p>
				<?php endif; ?>
			</div>
		</header>

		<div class="ps-legal-cards">
			<?php if ( empty( $sections ) ) : ?>
				<div class="ps-card ps-legal-card ps-legal-card--empty">
					<p><?php esc_html_e( 'متن این صفحه هنوز در پنل پنل‌شاپ → صفحات قانونی تنظیم نشده است.', 'panelshop' ); ?></p>
				</div>
			<?php else : ?>
				<?php foreach ( $sections as $index => $section ) : ?>
					<article class="ps-card ps-legal-card">
						<?php if ( ! empty( $section['title'] ) ) : ?>
							<h2 class="ps-legal-card-title">
								<span class="ps-legal-card-index"><?php echo esc_html( (string) ( $index + 1 ) ); ?></span>
								<?php echo esc_html( $section['title'] ); ?>
							</h2>
						<?php elseif ( 1 === count( $sections ) ) : ?>
							<h2 class="ps-legal-card-title ps-legal-card-title--plain"><?php echo esc_html( $title ); ?></h2>
						<?php endif; ?>
						<div class="ps-legal-card-body">
							<?php echo PanelShop_Legal::format_body( $section['body'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						</div>
					</article>
				<?php endforeach; ?>
			<?php endif; ?>
		</div>

		<footer class="ps-legal-footer">
			<a href="<?php echo esc_url( $shop_url ); ?>" class="ps-btn ps-btn-outline ps-legal-back">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
				<?php esc_html_e( 'بازگشت به فروشگاه', 'panelshop' ); ?>
			</a>
		</footer>
	</div>
</div>
