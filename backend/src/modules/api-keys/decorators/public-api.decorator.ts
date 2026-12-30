import { SetMetadata } from '@nestjs/common';

export const SKIP_API_KEY_METADATA = 'wiki_moon_skip_api_key';

export const SkipApiKey = () => SetMetadata(SKIP_API_KEY_METADATA, true);
