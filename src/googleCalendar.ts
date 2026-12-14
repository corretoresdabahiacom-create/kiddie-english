/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  User, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from './firebase';

// Login simples: só nome, e-mail e foto da conta Google (escopos padrão).
const loginProvider = new GoogleAuthProvider();

// Acesso à agenda só é pedido quando o responsável escolhe sincronizar um
// lembrete com a Google Agenda (minimização de dados, LGPD art. 6º, III).
const calendarProvider = new GoogleAuthProvider();
calendarProvider.addScope('https://www.googleapis.com/auth/calendar.events');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Try getting token or let host proceed
        if (onAuthSuccess) onAuthSuccess(user, "");
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Initiate Google Sign-In and retrieve Access Token.
// withCalendar=true pede também permissão para criar eventos na agenda.
export const googleSignIn = async (
  withCalendar = false
): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, withCalendar ? calendarProvider : loginProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken || "";
    // Só guardamos o token quando ele dá acesso à agenda.
    if (withCalendar) cachedAccessToken = token;
    return { user: result.user, accessToken: token };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

/**
 * Creates an event in Google Calendar for Kid's study reminders.
 * Recurrence matches selected study days of the week.
 */
export const createGoogleCalendarEvent = async (
  accessToken: string,
  title: string,
  timeHHMM: string,
  days: string[]
): Promise<{ success: boolean; eventId?: string; error?: string }> => {
  if (!accessToken) {
    return { success: false, error: "Conecte sua conta Google para sincronizar com a agenda." };
  }

  try {
    // Translate week names to Google Calendar RRULE BYDAY keywords
    // 'Monday' -> 'MO', 'Tuesday' -> 'TU', etc.
    const dayMap: Record<string, string> = {
      'Sunday': 'SU',
      'Monday': 'MO',
      'Tuesday': 'TU',
      'Wednesday': 'WE',
      'Thursday': 'TH',
      'Friday': 'FR',
      'Saturday': 'SA'
    };
    
    const selectedDays = days.map(d => dayMap[d] || d.substring(0, 2).toUpperCase());
    const byDayString = selectedDays.join(',');

    // Base date (Today, setting scheduled hours)
    const now = new Date();
    const [hours, minutes] = timeHHMM.split(':').map(Number);
    const startHour = hours || 15;
    const startMin = minutes || 0;
    
    const eventStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0);
    const eventEndDate = new Date(eventStartDate.getTime() + 30 * 60 * 1000); // 30 minutes duration

    const rrule = `RRULE:FREQ=WEEKLY;BYDAY=${byDayString}`;

    const eventPayload = {
      summary: `Kiddie English: ${title}`,
      description: `🎯 Hora de praticar inglês com o Robô Kiddie! Vamos completar os desafios de memória e evoluir seu avatar. Standards: American Common Core Curriculum.`,
      colorId: "9", // Bold blue
      start: {
        dateTime: eventStartDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York"
      },
      end: {
        dateTime: eventEndDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York"
      },
      recurrence: [rrule],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 10 },
          { method: 'email', minutes: 30 }
        ]
      }
    };

    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventPayload)
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Google API returned status ${response.status}: ${errBody}`);
    }

    const data = await response.json();
    return { success: true, eventId: data.id };
  } catch (err: any) {
    console.error("Failed to create Google Calendar Event:", err);
    return { success: false, error: err?.message || String(err) };
  }
};

/**
 * Lists forthcoming events from user's primary google calendar to verify sync
 */
export const listGoogleCalendarEvents = async (accessToken: string) => {
  if (!accessToken) return [];
  try {
    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=10&orderBy=startTime&singleEvents=true', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (res.ok) {
      const data = await res.json();
      return data.items || [];
    }
  } catch (err) {
    console.error("Failed to list Google Calendar events:", err);
  }
  return [];
};
