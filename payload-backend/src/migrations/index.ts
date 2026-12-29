import * as migration_20260729_161611_initial from './20260729_161611_initial';
import * as migration_20260729_164652_add_resources_collection from './20260729_164652_add_resources_collection';
import * as migration_20260729_205527_add_users_display_name_role from './20260729_205527_add_users_display_name_role';
import * as migration_20260730_201606_add_comments_collection from './20260730_201606_add_comments_collection';
import * as migration_20260730_203215_add_reports_collection from './20260730_203215_add_reports_collection';
import * as migration_20260730_204548_add_access_requests_collection from './20260730_204548_add_access_requests_collection';
import * as migration_20260730_210259_add_api_keys_collection from './20260730_210259_add_api_keys_collection';
import * as migration_20260730_214007_add_comments_author_name from './20260730_214007_add_comments_author_name';
import * as migration_20260731_000000_cascade_required_relationships from './20260731_000000_cascade_required_relationships';
import * as migration_20260821_071445_add_announcements_collection from './20260821_071445_add_announcements_collection';
import * as migration_20260821_074500_add_notifications_migration_history from './20260821_074500_add_notifications_migration_history';
import * as migration_20260821_191013 from './20260821_191013';
import * as migration_20260822_232715_add_resources_image from './20260822_232715_add_resources_image';
import * as migration_20260830_080003_add_access_requests_revoked_status from './20260830_080003_add_access_requests_revoked_status';
import * as migration_20260921_095316_add_resources_website_url from './20260921_095316_add_resources_website_url';
import * as migration_20260923_105027_add_resources_audio_preview_fields from './20260923_105027_add_resources_audio_preview_fields';
import * as migration_20261004_120000_add_resources_content_language from './20261004_120000_add_resources_content_language';
import * as migration_20261122_081736_add_resources_sheet_fields from './20261122_081736_add_resources_sheet_fields';
import * as migration_20261129_143432_add_resources_riwayah_images_only from './20261129_143432_add_resources_riwayah_images_only';
import * as migration_20261229_122910_add_resources_taxonomy_fields from './20261229_122910_add_resources_taxonomy_fields';

export const migrations = [
  {
    up: migration_20260729_161611_initial.up,
    down: migration_20260729_161611_initial.down,
    name: '20260729_161611_initial',
  },
  {
    up: migration_20260729_164652_add_resources_collection.up,
    down: migration_20260729_164652_add_resources_collection.down,
    name: '20260729_164652_add_resources_collection',
  },
  {
    up: migration_20260729_205527_add_users_display_name_role.up,
    down: migration_20260729_205527_add_users_display_name_role.down,
    name: '20260729_205527_add_users_display_name_role',
  },
  {
    up: migration_20260730_201606_add_comments_collection.up,
    down: migration_20260730_201606_add_comments_collection.down,
    name: '20260730_201606_add_comments_collection',
  },
  {
    up: migration_20260730_203215_add_reports_collection.up,
    down: migration_20260730_203215_add_reports_collection.down,
    name: '20260730_203215_add_reports_collection',
  },
  {
    up: migration_20260730_204548_add_access_requests_collection.up,
    down: migration_20260730_204548_add_access_requests_collection.down,
    name: '20260730_204548_add_access_requests_collection',
  },
  {
    up: migration_20260730_210259_add_api_keys_collection.up,
    down: migration_20260730_210259_add_api_keys_collection.down,
    name: '20260730_210259_add_api_keys_collection',
  },
  {
    up: migration_20260730_214007_add_comments_author_name.up,
    down: migration_20260730_214007_add_comments_author_name.down,
    name: '20260730_214007_add_comments_author_name',
  },
  {
    up: migration_20260731_000000_cascade_required_relationships.up,
    down: migration_20260731_000000_cascade_required_relationships.down,
    name: '20260731_000000_cascade_required_relationships',
  },
  {
    up: migration_20260821_071445_add_announcements_collection.up,
    down: migration_20260821_071445_add_announcements_collection.down,
    name: '20260821_071445_add_announcements_collection',
  },
  {
    up: migration_20260821_074500_add_notifications_migration_history.up,
    down: migration_20260821_074500_add_notifications_migration_history.down,
    name: '20260821_074500_add_notifications_migration_history',
  },
  {
    up: migration_20260821_191013.up,
    down: migration_20260821_191013.down,
    name: '20260821_191013',
  },
  {
    up: migration_20260822_232715_add_resources_image.up,
    down: migration_20260822_232715_add_resources_image.down,
    name: '20260822_232715_add_resources_image',
  },
  {
    up: migration_20260830_080003_add_access_requests_revoked_status.up,
    down: migration_20260830_080003_add_access_requests_revoked_status.down,
    name: '20260830_080003_add_access_requests_revoked_status',
  },
  {
    up: migration_20260921_095316_add_resources_website_url.up,
    down: migration_20260921_095316_add_resources_website_url.down,
    name: '20260921_095316_add_resources_website_url',
  },
  {
    up: migration_20260923_105027_add_resources_audio_preview_fields.up,
    down: migration_20260923_105027_add_resources_audio_preview_fields.down,
    name: '20260923_105027_add_resources_audio_preview_fields',
  },
  {
    up: migration_20261004_120000_add_resources_content_language.up,
    down: migration_20261004_120000_add_resources_content_language.down,
    name: '20261004_120000_add_resources_content_language',
  },
  {
    up: migration_20261122_081736_add_resources_sheet_fields.up,
    down: migration_20261122_081736_add_resources_sheet_fields.down,
    name: '20261122_081736_add_resources_sheet_fields',
  },
  {
    up: migration_20261129_143432_add_resources_riwayah_images_only.up,
    down: migration_20261129_143432_add_resources_riwayah_images_only.down,
    name: '20261129_143432_add_resources_riwayah_images_only',
  },
  {
    up: migration_20261229_122910_add_resources_taxonomy_fields.up,
    down: migration_20261229_122910_add_resources_taxonomy_fields.down,
    name: '20261229_122910_add_resources_taxonomy_fields'
  },
];
