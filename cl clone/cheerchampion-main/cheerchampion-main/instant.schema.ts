// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    $files: i.entity({
      path: i.string().unique().indexed(),
      url: i.any(),
    }),
    $users: i.entity({
      email: i.string().unique().indexed(),
    }),
    kudo_comments: i.entity({
      comment: i.string(),
    }),
    kudo_likes: i.entity({}),
    kudo_receiver: i.entity({}),
    kudos: i.entity({
      created_at: i.date().indexed(),
      file_url: i.string(),
      kudo: i.string(),
    }),
    otps: i.entity({
      created_at: i.date().indexed(),
      email: i.string().indexed(),
      expired_at: i.date(),
      mobile: i.string().indexed(),
      country_code: i.string().indexed(),
      otp: i.string(),
      otp_attempted: i.number(),
      otp_resend: i.date(),
      blocked_until: i.date(),
      otp_type: i.string().indexed(),
    }),
    user_profile: i.entity({
      $users: i.string().indexed(),
      $files: i.string().indexed(),
      country_code: i.string().indexed(),
      created_at: i.date(),
      email2: i.string().unique().indexed(),
      email3: i.string().unique().indexed(),
      slug: i.string().unique().indexed(),
      last_login_at: i.date(),
      last_login_ip: i.string(),
      logins: i.number(),
      mobile1: i.string().indexed(),
      mobile2: i.string().indexed(),
      mobile3: i.string().indexed(),
      mobile1_country_code: i.string().indexed(),
      mobile2_country_code: i.string().indexed(),
      mobile3_country_code: i.string().indexed(),
      name: i.string(),
      bio: i.string(),
      photo_url: i.string(),
      updated_at: i.date(),
    }),
  },
  links: {
    kudo_comments$users: {
      forward: {
        on: "kudo_comments",
        has: "one",
        label: "$users",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "kudo_comments",
      },
    },
    kudo_commentsKudos: {
      forward: {
        on: "kudo_comments",
        has: "one",
        label: "kudos",
      },
      reverse: {
        on: "kudos",
        has: "many",
        label: "kudo_comments",
      },
    },
    kudo_likes$users: {
      forward: {
        on: "kudo_likes",
        has: "one",
        label: "$users",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "kudo_likes",
      },
    },
    kudo_likesKudos: {
      forward: {
        on: "kudo_likes",
        has: "one",
        label: "kudos",
      },
      reverse: {
        on: "kudos",
        has: "many",
        label: "kudo_likes",
      },
    },
    kudo_receiver$users: {
      forward: {
        on: "kudo_receiver",
        has: "many",
        label: "$users",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "kudo_receiver",
      },
    },
    kudo_receiverKudos: {
      forward: {
        on: "kudo_receiver",
        has: "many",
        label: "kudos",
      },
      reverse: {
        on: "kudos",
        has: "many",
        label: "kudo_receiver",
      },
    },
    kudos$files: {
      forward: {
        on: "kudos",
        has: "one",
        label: "$files",
      },
      reverse: {
        on: "$files",
        has: "many",
        label: "kudos",
      },
    },
    kudos$users: {
      forward: {
        on: "kudos",
        has: "many",
        label: "$users",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "kudos",
      },
    },
    user_profile$users: {
      forward: {
        on: "user_profile",
        has: "one",
        label: "$users",
      },
      reverse: {
        on: "$users",
        has: "one",
        label: "user_profile",
      },
    },
    user_profile$files: {
      forward: {
        on: "user_profile",
        has: "one",
        label: "$files",
      },
      reverse: {
        on: "$files",
        has: "many",
        label: "user_profile",
      },
    },
  },
  rooms: {},
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
