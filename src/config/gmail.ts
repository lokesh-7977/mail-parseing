import { google } from 'googleapis';
import { env } from './env';

export const createGmailClient = () => {
  const auth = new google.auth.OAuth2(
    env.GMAIL_CLIENT_ID,
    env.GMAIL_CLIENT_SECRET,
    env.GMAIL_REDIRECT_URI
  );

  auth.setCredentials({ refresh_token: env.GMAIL_REFRESH_TOKEN });

  return google.gmail({ version: 'v1', auth });
};
