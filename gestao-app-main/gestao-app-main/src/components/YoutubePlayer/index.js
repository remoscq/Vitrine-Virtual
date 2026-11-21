/**
 * YoutubePlayer — componente isolado para exibição de vídeo do YouTube via WebView.
 *
 * Funcionalidades:
 *  - Aceita `videoId` já extraído ou `url` bruta (extração interna via getYouTubeID)
 *  - Valida o ID antes de montar a WebView
 *  - Captura erros da WebView (onError, onHttpError) e estado interno de erro
 *    via postMessage — cobrindo o erro 153 (embed bloqueado pelo proprietário)
 *  - Exibe fallback amigável quando: ID inválido / erro de carregamento / erro 153
 *  - Fallback oferece botão "Abrir no YouTube" (quando URL válida existe) e
 *    "Tentar novamente" para erros de rede transitórios
 *  - Sem crashes nem logs excessivos em erros assíncronos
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

// HTML injetado na WebView para capturar erros internos do player (incluindo
// o erro 153 — "Video unavailable / Embedding disabled by request").
// O player envia um postMessage com { type: 'YT_ERROR', code: <número> }.
const YOUTUBE_EMBED_HTML = (videoId) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #000; }
    iframe { width: 100%; height: 100%; border: none; }
  </style>
</head>
<body>
  <div id="player"></div>
  <script>
    // Carrega a IFrame API do YouTube
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);

    var player;
    function onYouTubeIframeAPIReady() {
      player = new YT.Player('player', {
        videoId: '${videoId}',
        playerVars: {
          autoplay: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onError: function(event) {
            // Encaminha o código de erro para o React Native via postMessage
            window.ReactNativeWebView.postMessage(
              JSON.stringify({ type: 'YT_ERROR', code: event.data })
            );
          }
        }
      });
    }
  </script>
</body>
</html>
`

// Códigos de erro do player do YouTube relevantes para o fallback
const YT_ERROR_CODES = {
  2: 'Parâmetro de requisição inválido.',
  5: 'Erro no player HTML5.',
  100: 'Vídeo não encontrado ou removido.',
  101: 'Incorporação bloqueada pelo proprietário do vídeo.',
  150: 'Incorporação bloqueada pelo proprietário do vídeo.', // alias de 101
  153: 'Vídeo não disponível para incorporação (Erro 153).'  // variante reportada em campo
}

const getErrorMessage = (code) =>
  YT_ERROR_CODES[code] ?? `Erro do player (código ${code}).`

// ----- Componente principal -----

const YoutubePlayer = ({ videoId, url, height = 220, style }) => {
  // Resolve o ID: prefere `videoId` direto; extrai de `url` como fallback
  const resolvedId = React.useMemo(() => {
    if (videoId && typeof videoId === 'string' && videoId.trim().length === 11) {
      return videoId.trim()
    }
    return getYouTubeID(url ?? '')
  }, [videoId, url])

  // URL canônica para o botão "Abrir no YouTube"
  const youtubeUrl = resolvedId
    ? `https://www.youtube.com/watch?v=${resolvedId}`
    : null

  const [playerError, setPlayerError] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  // Chave usada para remontar a WebView ao tentar novamente
  const [retryKey, setRetryKey] = React.useState(0)

  // Reseta o estado de erro sempre que o ID mudar
  React.useEffect(() => {
    setPlayerError(null)
    setLoading(true)
  }, [resolvedId, retryKey])

  // Sem ID válido → fallback imediato, sem WebView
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

  // Com ID válido mas erro reportado pelo player → fallback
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

  // Mensagens recebidas da WebView (erros internos do player YT)
  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data)
      if (data?.type === 'YT_ERROR') {
        setPlayerError(getErrorMessage(data.code))
      }
    } catch {
      // Mensagem não-JSON de outras origens — ignora silenciosamente
    }
  }

  // Erros de carregamento da própria WebView (rede, recurso não carregado)
  const handleError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent
    const description = nativeEvent?.description ?? 'Falha ao carregar o vídeo.'
    // Erros de rede durante a sessão — evita log excessivo em background
    if (__DEV__) {
      console.warn('[YoutubePlayer] WebView onError:', description)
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
        source={{ html: YOUTUBE_EMBED_HTML(resolvedId) }}
        style={localStyles.webview}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        onMessage={handleMessage}
        onError={handleError}
        onHttpError={handleHttpError}
        onLoad={() => setLoading(false)}
        // Suprime o log de erro assíncrono gerado por requisições canceladas no unmount
        onContentProcessDidTerminate={() => {}}
      />
    </View>
  )
}

// ----- Sub-componente: layout de fallback -----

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
  // Fallback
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
