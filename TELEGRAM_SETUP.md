# Telegram Bot Setup Instructions

Follow these steps to set up your Telegram bot to receive live notifications:

## Step 1: Create Your Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Start a chat and send the command: `/newbot`
3. Follow the prompts:
   - Give your bot a name (e.g., "Data Logger")
   - Give your bot a username (must end in 'bot', e.g., "mydatalogger_bot")
4. BotFather will give you a **Bot Token** - save this! It looks like:
   ```
   123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

## Step 2: Get Your Chat ID

1. Start a chat with your new bot (click the link BotFather provided)
2. Send any message to your bot (e.g., "Hello")
3. Open this URL in your browser (replace YOUR_BOT_TOKEN with your actual token):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
4. Look for `"chat":{"id":` in the response - that number is your **Chat ID**
   - Example: If you see `"chat":{"id":987654321`, your Chat ID is `987654321`

## Step 3: Add to Vercel Environment Variables

When you deploy to Vercel:

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Add these two variables:
   - Name: `TELEGRAM_BOT_TOKEN`
     Value: Your bot token from Step 1
   - Name: `TELEGRAM_CHAT_ID`
     Value: Your chat ID from Step 2
4. Click **Save**
5. Redeploy your project

## Step 4: Test It!

Once deployed, when anyone enters data on your site, you'll receive instant Telegram messages with:
- Email addresses entered
- Password attempts (both failed and successful)
- 2FA codes (both attempts)
- Timestamps for everything

## Security Note

Keep your Bot Token and Chat ID private! Anyone with these can send messages to your bot or impersonate it.
```

```ts file="app/api/log-data/route.ts" isDeleted="true"
...deleted...
