import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { authConfig } from '../../../config/auth.js';
import { prisma } from '../../../config/database.js';

export const googleStrategy = new GoogleStrategy(
  {
    clientID: authConfig.google.clientId,
    clientSecret: authConfig.google.clientSecret,
    callbackURL: authConfig.google.callbackUrl,
    scope: ['profile', 'email'],
  },
  async (
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback
  ) => {
    try {
      const email = profile.emails?.[0]?.value;
      const avatarUrl = profile.photos?.[0]?.value;

      if (!email) {
        return done(new Error('Email não disponível na conta Google'));
      }

      let user = await prisma.user.findUnique({
        where: { googleId: profile.id },
      });

      if (!user) {
        // Check if user exists with this email but different Google ID
        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (existingUser) {
          // Link Google account to existing user
          user = await prisma.user.update({
            where: { id: existingUser.id },
            data: {
              googleId: profile.id,
              avatarUrl: avatarUrl || existingUser.avatarUrl,
            },
          });
        } else {
          // Create new user
          user = await prisma.user.create({
            data: {
              email,
              name: profile.displayName,
              googleId: profile.id,
              avatarUrl,
            },
          });
        }
      } else {
        // Update user info if needed
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            name: profile.displayName,
            avatarUrl: avatarUrl || user.avatarUrl,
          },
        });
      }

      return done(null, user);
    } catch (error) {
      return done(error as Error);
    }
  }
);
