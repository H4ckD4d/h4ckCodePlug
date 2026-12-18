# Abrindo o h4ckCodePlug no macOS

O h4ckCodePlug é distribuído como app **universal** (roda nativo em Intel e Apple Silicon).

Enquanto o projeto não tiver um certificado Apple Developer, o app não é notarizado
e o macOS pode bloquear a primeira abertura com a mensagem "não pode ser aberto"
ou "está danificado".

## Liberando a primeira abertura

1. Abra o `.dmg` e arraste o **h4ckCodePlug** para **Aplicativos**.
2. Tente abrir o app uma vez (o macOS vai bloquear).
3. Vá em **Ajustes do Sistema > Privacidade e Segurança**, role até o fim e clique em **Abrir Mesmo Assim**.

Se aparecer "está danificado", rode no Terminal:

```sh
xattr -dr com.apple.quarantine /Applications/h4ckCodePlug.app
```

## Cabo de programação

A maioria dos cabos usa chips USB-serial (Prolific PL2303, CH340, FTDI). O macOS
recente já reconhece vários deles. A aba **Rádio** do app lista as portas
encontradas; se o cabo não aparecer, instale o driver do fabricante do chip.

## Assinatura oficial (para o mantenedor)

O workflow `release.yml` já está preparado para assinar e notarizar. Basta
cadastrar os secrets `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`,
`APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD` e `APPLE_TEAM_ID` no
repositório (requer conta Apple Developer).
