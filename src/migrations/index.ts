import * as migration_20261128_222824_initial from './20261128_222824_initial';
import * as migration_20261128_224441_blob_prefix from './20261128_224441_blob_prefix';

export const migrations = [
  {
    up: migration_20261128_222824_initial.up,
    down: migration_20261128_222824_initial.down,
    name: '20261128_222824_initial',
  },
  {
    up: migration_20261128_224441_blob_prefix.up,
    down: migration_20261128_224441_blob_prefix.down,
    name: '20261128_224441_blob_prefix'
  },
];
