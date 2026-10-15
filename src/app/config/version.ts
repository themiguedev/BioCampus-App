export const APP_VERSION = "1.0.16";
export const APP_VERSION_CODE = 2610142207;
export const UPDATE_CHECK_URL = "https://raw.githubusercontent.com/themiguedev/biocampus-download/main/version.json";
export const DOWNLOAD_PAGE_URL = "https://themiguedev.github.io/biocampus-download/";
export const DIRECT_APK_URL = "https://themiguedev.github.io/biocampus-download/BioCampus-Latest.apk";

export interface RemoteVersionInfo {
  version: string;
  versionCode: number;
  timestamp?: string;
  downloadUrl?: string;
  notes?: string;
  forceUpdate?: boolean;
}
