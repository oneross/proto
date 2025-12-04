# Deepgram Setup

Deepgram provides real-time speech-to-text via WebSocket with:
- ~300ms latency
- Interim results (words appear as you speak)
- Final results (confirmed transcription)
- Punctuation and formatting

## Get Your API Key

1. Go to **https://console.deepgram.com/signup**
2. Sign up (free tier includes $200 credit - plenty for demos)
3. After signup, go to **API Keys** in the left sidebar
4. Click **Create a New API Key**
5. Name it "Proto" or whatever you like
6. Copy the key (you won't see it again)

## Add Key to Proto

Create a `.env` file in the project root:

```bash
echo "VITE_DEEPGRAM_API_KEY=your-key-here" > .env
```

Or set it directly:
```bash
export VITE_DEEPGRAM_API_KEY=your-key-here
```

Then restart the dev server.

## Pricing

- Free tier: $200 credit (no credit card required)
- Pay-as-you-go: ~$0.0043/minute
- A 10-minute demo costs about $0.04

## Test Your Key

```bash
curl -X POST "https://api.deepgram.com/v1/listen" \
  -H "Authorization: Token YOUR_API_KEY" \
  -H "Content-Type: audio/wav" \
  --data-binary @sample.wav
```

If you get a JSON response with transcription, you're good.
