import type { InstantRules } from "@instantdb/react";

const rules = {
  kudos: {
    bind: [
      "isOwner",
      "auth.id != null && auth.id == data.ref('$users.id')",
      "isLoggedIn",
      "auth.id != null",
    ],
    allow: {
      view: "true",
      create: "isLoggedIn",
      delete: "isOwner",
      update: "isOwner",
    },
  },
  $files: {
    bind: [
      "isOwner",
      "auth.id != null && auth.id == data.ref('user_profile.$users.id')",
      "isLoggedIn",
      "auth.id != null",
    ],
    allow: {
      view: "isLoggedIn",
      create: "isLoggedIn",
      delete: "isOwner",
    },
  },
  $users: {
    bind: ["isLoggedIn", "auth.id != null"],
    allow: {
      view: "isLoggedIn",
    },
  },
  user_profile: {
    bind: [
      "isOwner",
      "auth.id != null && auth.id == data.ref('$users.id')",
      "isLoggedIn",
      "auth.id != null",
    ],
    allow: {
      view: "isLoggedIn",
      create: "isLoggedIn",
      delete: "isOwner",
      update: "isOwner",
    },
  },
} satisfies InstantRules;

export default rules;
