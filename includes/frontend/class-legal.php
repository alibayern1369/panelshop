<?php
/**
 * Legal pages — terms & returns.
 *
 * @package PanelShop
 */

defined( 'ABSPATH' ) || exit;

class PanelShop_Legal {

	/**
	 * Register shortcodes.
	 */
	public function register_shortcodes(): void {
		add_shortcode( 'panelshop_terms', array( $this, 'render_terms' ) );
		add_shortcode( 'panelshop_returns', array( $this, 'render_returns' ) );
	}

	/**
	 * Public URL for a legal page.
	 *
	 * @param string $type terms|returns.
	 */
	public static function get_page_url( string $type ): string {
		$key = 'terms' === $type ? 'panelshop_terms_page_id' : 'panelshop_returns_page_id';
		$id  = (int) get_option( $key );

		return $id > 0 ? ( get_permalink( $id ) ?: '' ) : '';
	}

	/**
	 * Split admin content into card sections (## Title).
	 *
	 * @return array<int, array{title: string, body: string}>
	 */
	public static function parse_sections( string $content ): array {
		$content = trim( $content );
		if ( '' === $content ) {
			return array();
		}

		if ( ! preg_match( '/^##\s+/m', $content ) ) {
			return array(
				array(
					'title' => '',
					'body'  => $content,
				),
			);
		}

		$parts = preg_split( '/^##\s+/m', $content );
		if ( ! is_array( $parts ) ) {
			return array(
				array(
					'title' => '',
					'body'  => $content,
				),
			);
		}

		array_shift( $parts );

		$sections = array();
		foreach ( $parts as $part ) {
			$part = trim( (string) $part );
			if ( '' === $part ) {
				continue;
			}

			$chunks = preg_split( "/\r\n|\n|\r/", $part, 2 );
			$title  = trim( (string) ( $chunks[0] ?? '' ) );
			$body   = trim( (string) ( $chunks[1] ?? '' ) );

			if ( '' === $body && '' !== $title ) {
				$body  = $title;
				$title = '';
			}

			if ( '' === $body ) {
				continue;
			}

			$sections[] = array(
				'title' => $title,
				'body'  => $body,
			);
		}

		return $sections;
	}

	/**
	 * Render formatted section body.
	 */
	public static function format_body( string $body ): string {
		return wpautop( wp_kses_post( $body ) );
	}

	/**
	 * Terms page shortcode.
	 */
	public function render_terms( array $atts = array() ): string {
		return $this->render_page( 'terms' );
	}

	/**
	 * Returns policy shortcode.
	 */
	public function render_returns( array $atts = array() ): string {
		return $this->render_page( 'returns' );
	}

	/**
	 * Render legal page by type.
	 */
	private function render_page( string $type ): string {
		$settings = PanelShop_Settings::get( 'legal' );
		$prefix   = 'terms' === $type ? 'terms' : 'returns';

		$title   = trim( (string) ( $settings[ $prefix . '_title' ] ?? '' ) );
		$intro   = trim( (string) ( $settings[ $prefix . '_intro' ] ?? '' ) );
		$content = trim( (string) ( $settings[ $prefix . '_content' ] ?? '' ) );
		$updated = trim( (string) ( $settings[ $prefix . '_updated' ] ?? '' ) );

		if ( '' === $title ) {
			$title = 'terms' === $type ? 'شرایط و قوانین فروشگاه' : 'سیاست بازگشت کالا';
		}

		PanelShop_Frontend::enqueue();

		wp_enqueue_style(
			'panelshop-legal',
			PANELSHOP_PLUGIN_URL . 'assets/css/legal.css',
			array( 'panelshop-frontend', 'panelshop-prototype-ui' ),
			PANELSHOP_VERSION
		);

		$sections = self::parse_sections( $content );
		$shop_url = wc_get_page_permalink( 'shop' ) ?: home_url( '/' );

		ob_start();
		PanelShop_Frontend::load_template(
			'legal/page',
			array(
				'page_type' => $type,
				'title'     => $title,
				'intro'     => $intro,
				'updated'   => $updated,
				'sections'  => $sections,
				'shop_url'  => $shop_url,
			)
		);
		return ob_get_clean();
	}
}
