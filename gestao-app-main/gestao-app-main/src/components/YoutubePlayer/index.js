/**
 * YoutubePlayer — componente isolado para exibição de vídeo do YouTube via WebView.
 */

import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  ActivityIndicator
} from 'react-native'
import WebView from 'react-native-webview'
import PhosphorIcon from '../PhosphorIcon'
import Themes from '../../constants/Themes'
import { getYouTubeID } from '../../utils/general'

const APP_ORIGIN = 'https://vitrinevirtual.com.br'

// Script injetado dentro da própria página /embed/ do YouTube para detectar
// se o player renderizou a tela nativa de erro (100, 101, 150, 152, 152-4, 153)
const ERROR_DETECTOR_JS = `
  (function() {
    function checkPlayerError() {
      var errorEl = document.querySelector('.ytp-error, .ytp-error-content-wrap-reason');
      if (errorEl) {
        var text = (errorEl.innerText || '').trim();
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ type: 'YT_EMBED_ERROR', reason: text })
          );
        }
        return true;
      }
      return false;
    }

    if (!checkPlayerError()) {
      var observer = new MutationObserver(function() {
        if (checkPlayerError()) observer.disconnect();
      });
      observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
      });
      setTimeout(function() {
        checkPlayerError();
        observer.disconnect();
      }, 8000);
    }
  })();
  true;
`

const YoutubePlayer = ({ videoId, url, height = 220, style }) => {
  const resolvedId = React.useMemo(() => {
    if (videoId && typeof videoId === 'string' && videoId.trim().length === 11) {
      return videoId.trim()
    }
    return getYouTubeID(url ?? '')
  }, [videoId, url])

  const youtubeUrl = resolvedId
    ? `https://www.youtube.com/watch?v=${resolvedId}`
    : null

  const embedUrl = resolvedId
    ? `https://www.youtube.com/embed/${resolvedId}?playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(APP_ORIGIN)}&widget_referrer=${encodeURIComponent(APP_ORIGIN)}`
    : null

  const [playerError, setPlayerError] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [retryKey, setRetryKey] = React.useState(0)

  React.useEffect(() => {
    setPlayerError(null)
    setLoading(true)
  }, [resolvedId, retryKey])

  if (!resolvedId) {
    return (
      <FallbackView
        message="Nenhum vídeo de boas-vindas configurado."
        youtubeUrl={null}
        onRetry={null}
        height={height}
        style={style}
        showRetry={false}
      />
    )
  }

  if (playerError) {
    return (
      <FallbackView
        message={playerError}
        youtubeUrl={youtubeUrl}
        onRetry={() => setRetryKey((k) => k + 1)}
        height={height}
        style={style}
        showRetry={true}
      />
    )
  }

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data)
      if (data?.type === 'YT_EMBED_ERROR') {
        setPlayerError(
          data.reason || 'Incorporação bloqueada pelo proprietário do vídeo.'
        )
      }
    } catch {
      // Ignora mensagens não-JSON
    }
  }

  const handleError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent
    if (__DEV__) {
      console.warn('[YoutubePlayer] WebView onError:', nativeEvent?.description)
    }
    setPlayerError('Não foi possível carregar o vídeo. Verifique sua conexão.')
  }

  const handleHttpError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent
    const statusCode = nativeEvent?.statusCode
    if (statusCode && statusCode >= 400) {
      if (__DEV__) {
        console.warn('[YoutubePlayer] WebView HTTP error:', statusCode)
      }
      setPlayerError('Vídeo indisponível no momento.')
    }
  }

  return (
    <View style={[localStyles.wrapper, { height }, style]}>
      {loading && (
        <View style={localStyles.loadingOverlay}>
          <ActivityIndicator size="large" color={Themes.COLORS.AZUL_PRINCIPAL} />
        </View>
      )}
      <WebView
        key={retryKey}
        source={{
          uri: embedUrl,
          headers: {
            Referer: APP_ORIGIN
          }
        }}
        style={localStyles.webview}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        userAgent="Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
        injectedJavaScript={ERROR_DETECTOR_JS}
        onMessage={handleMessage}
        onError={handleError}
        onHttpError={handleHttpError}
        onLoadEnd={() => setLoading(false)}
        onContentProcessDidTerminate={() => {}}
      />
    </View>
  )
}

const FallbackView = ({ message, youtubeUrl, onRetry, height, style, showRetry }) => {
  const handleOpenExternal = () => {
    if (!youtubeUrl) return
    Linking.openURL(youtubeUrl).catch(() => {
      if (__DEV__) console.warn('[YoutubePlayer] Linking.openURL falhou:', youtubeUrl)
    })
  }

  return (
    <View style={[localStyles.fallback, { height }, style]}>
      <PhosphorIcon
        name="youtube-logo"
        size={40}
        color={Themes.COLORS.MUTED}
      />
      <Text style={localStyles.fallbackTitle}>Vídeo indisponível</Text>
      <Text style={localStyles.fallbackMessage}>{message}</Text>

      <View style={localStyles.fallbackButtons}>
        {youtubeUrl && (
          <TouchableOpacity
            style={[localStyles.btn, localStyles.btnPrimary]}
            onPress={handleOpenExternal}
            accessibilityLabel="Abrir vídeo no YouTube"
            accessibilityRole="button"
          >
            <PhosphorIcon name="arrow-square-out" size={16} color={Themes.COLORS.WHITE} />
            <Text style={localStyles.btnPrimaryText}> Abrir no YouTube</Text>
          </TouchableOpacity>
        )}

        {showRetry && onRetry && (
          <TouchableOpacity
            style={[localStyles.btn, localStyles.btnSecondary]}
            onPress={onRetry}
            accessibilityLabel="Tentar carregar o vídeo novamente"
            accessibilityRole="button"
          >
            <PhosphorIcon name="arrow-clockwise" size={16} color={Themes.COLORS.AZUL_PRINCIPAL} />
            <Text style={localStyles.btnSecondaryText}> Tentar novamente</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const localStyles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative'
  },
  webview: {
    flex: 1,
    backgroundColor: '#000'
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1
  },
  fallback: {
    width: '100%',
    borderRadius: 10,
    backgroundColor: Themes.COLORS.FOREGROUND,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 8
  },
  fallbackTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Themes.COLORS.GRAY,
    marginTop: 4
  },
  fallbackMessage: {
    fontSize: 13,
    color: Themes.COLORS.MUTED,
    textAlign: 'center',
    marginBottom: 8
  },
  fallbackButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8
  },
  btnPrimary: {
    backgroundColor: Themes.COLORS.AZUL_PRINCIPAL
  },
  btnPrimaryText: {
    color: Themes.COLORS.WHITE,
    fontSize: 13,
    fontWeight: '600'
  },
  btnSecondary: {
    borderWidth: 1,
    borderColor: Themes.COLORS.AZUL_PRINCIPAL,
    backgroundColor: Themes.COLORS.FOREGROUND
  },
  btnSecondaryText: {
    color: Themes.COLORS.AZUL_PRINCIPAL,
    fontSize: 13,
    fontWeight: '600'
  }
})

export default YoutubePlayer