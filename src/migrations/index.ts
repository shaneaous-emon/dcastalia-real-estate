import * as migration_20261128_222824_initial from './20261128_222824_initial';
import * as migration_20261128_224441_blob_prefix from './20261128_224441_blob_prefix';
import * as migration_20261128_233321_layout_controls from './20261128_233321_layout_controls';
import * as migration_20261222_191509_v1_1_logo_tile_service_problem from './20261222_191509_v1_1_logo_tile_service_problem';
import * as migration_20261222_191600_v1_1_content from './20261222_191600_v1_1_content';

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
    up: migration_20261222_191509_v1_1_logo_tile_service_problem.up,
    down: migration_20261222_191509_v1_1_logo_tile_service_problem.down,
    name: '20261222_191509_v1_1_logo_tile_service_problem'
  },
  {
    up: migration_20261222_191600_v1_1_content.up,
    down: migration_20261222_191600_v1_1_content.down,
    name: '20261222_191600_v1_1_content',
  },
];
