import type { Group } from "../../../types/types";

// Per account (in this browser) flags for the setup checklist
const storageKey = (email: string, what: "invited" | "dismissed") => `sharespend:setup:${email}:${what}`;
const INVITED_EVENT = "sharespend:invited";

export const readSetupFlag = (email: string, what: "invited" | "dismissed") => {
  try {
    return localStorage.getItem(storageKey(email, what)) === "1";
  } catch {
    return false;
  }
};

export const writeSetupFlag = (email: string, what: "invited" | "dismissed") => {
  try {
    localStorage.setItem(storageKey(email, what), "1");
  } catch {
    /* storage not available */
  }
};

/** Records that the user shared an invite and tells the checklist to tick it off */
export const markInvited = (email: string) => {
  writeSetupFlag(email, "invited");
  window.dispatchEvent(new Event(INVITED_EVENT));
};

export const onInvited = (handler: () => void) => {
  window.addEventListener(INVITED_EVENT, handler);
  return () => window.removeEventListener(INVITED_EVENT, handler);
};

/** Ready-to-send invite text: friends log in, then join with the password */
export const inviteMessage = (group: Group) =>
  `Join my group "${group.name}" on ShareSpend to split our expenses!\n\n` +
  `1. Log in at ${window.location.origin}/loginpage\n` +
  `2. Go to My group → Join group\n` +
  `3. Enter the password: ${group.groupPassword}`;
