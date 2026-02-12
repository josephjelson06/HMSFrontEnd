export interface FirmwareVersion {
  id: string;
  version: string;
  release_date: string;
  status: 'stable' | 'beta' | 'deprecated';
  applicable_models: string[];
  description?: string;
  download_url?: string;
  checksum?: string;
}

export interface CreateFirmwarePayload {
  version: string;
  status: 'stable' | 'beta';
  applicable_models: string[];
  description?: string;
}
