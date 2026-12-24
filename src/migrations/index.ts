import * as migration_20261128_222824_initial from './20261128_222824_initial';
import * as migration_20261128_224441_blob_prefix from './20261128_224441_blob_prefix';
import * as migration_20261128_233321_layout_controls from './20261128_233321_layout_controls';
import * as migration_20261222_194926_v1_2_defaults from './20261222_194926_v1_2_defaults';
import * as migration_20261222_195000_v1_2_content from './20261222_195000_v1_2_content';
import * as migration_20261223_112350_v2_1_work_defaults from './20261223_112350_v2_1_work_defaults';
import * as migration_20261223_112400_v2_1_work_content from './20261223_112400_v2_1_work_content';
import * as migration_20261223_130000_v2_2_content from './20261223_130000_v2_2_content';
import * as migration_20261223_140000_v2_2_mobile_grid from './20261223_140000_v2_2_mobile_grid';
import * as migration_20261223_175759_v2_4_hero_labels from './20261223_175759_v2_4_hero_labels';
import * as migration_20261224_073000_v2_7_covers from './20261224_073000_v2_7_covers';
import * as migration_20261224_120346_v3_0_admin_and_email from './20261224_120346_v3_0_admin_and_email';
import * as migration_20261224_130954_v3_2_budget_and_reply from './20261224_130954_v3_2_budget_and_reply';
import * as migration_20261224_155600_v3_3_message_files_replies from './20261224_155600_v3_3_message_files_replies';

export const migrations = [
  {
    up: migration_20261128_222824_initial.up,
    down: migration_20261128_222824_initial.down,
    name: '20261128_222824_initial',
  },
  {
    up: migration_20261128_224441_blob_prefix.up,
    down: migration_20261128_224441_blob_prefix.down,
    name: '20261128_224441_blob_prefix',
  },
  {
    up: migration_20261128_233321_layout_controls.up,
    down: migration_20261128_233321_layout_controls.down,
    name: '20261128_233321_layout_controls',
  },
  {
    up: migration_20261222_194926_v1_2_defaults.up,
    down: migration_20261222_194926_v1_2_defaults.down,
    name: '20261222_194926_v1_2_defaults',
  },
  {
    up: migration_20261222_195000_v1_2_content.up,
    down: migration_20261222_195000_v1_2_content.down,
    name: '20261222_195000_v1_2_content',
  },
  {
    up: migration_20261223_112350_v2_1_work_defaults.up,
    down: migration_20261223_112350_v2_1_work_defaults.down,
    name: '20261223_112350_v2_1_work_defaults',
  },
  {
    up: migration_20261223_112400_v2_1_work_content.up,
    down: migration_20261223_112400_v2_1_work_content.down,
    name: '20261223_112400_v2_1_work_content',
  },
  {
    up: migration_20261223_130000_v2_2_content.up,
    down: migration_20261223_130000_v2_2_content.down,
    name: '20261223_130000_v2_2_content',
  },
  {
    up: migration_20261223_140000_v2_2_mobile_grid.up,
    down: migration_20261223_140000_v2_2_mobile_grid.down,
    name: '20261223_140000_v2_2_mobile_grid',
  },
  {
    up: migration_20261223_175759_v2_4_hero_labels.up,
    down: migration_20261223_175759_v2_4_hero_labels.down,
    name: '20261223_175759_v2_4_hero_labels',
  },
  {
    up: migration_20261224_073000_v2_7_covers.up,
    down: migration_20261224_073000_v2_7_covers.down,
    name: '20261224_073000_v2_7_covers',
  },
  {
    up: migration_20261224_120346_v3_0_admin_and_email.up,
    down: migration_20261224_120346_v3_0_admin_and_email.down,
    name: '20261224_120346_v3_0_admin_and_email',
  },
  {
    up: migration_20261224_130954_v3_2_budget_and_reply.up,
    down: migration_20261224_130954_v3_2_budget_and_reply.down,
    name: '20261224_130954_v3_2_budget_and_reply',
  },
  {
    up: migration_20261224_155600_v3_3_message_files_replies.up,
    down: migration_20261224_155600_v3_3_message_files_replies.down,
    name: '20261224_155600_v3_3_message_files_replies'
  },
];
