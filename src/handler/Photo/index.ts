import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  unlink,
} from '@dr.pogodin/react-native-fs';

const getFilePath = (path: string) => path.replace(/^file:\/\//, '');

export async function savePhoto(uri: string): Promise<string> {
  const sourcePath = getFilePath(uri);
  const extension = sourcePath.match(/\.([a-z0-9]+)(?:\?.*)?$/i)?.[1] || 'jpg';
  const destinationPath = `${DocumentDirectoryPath}/profile-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extension}`;

  await copyFile(sourcePath, destinationPath);
  return destinationPath;
}

export async function photoExists(path: string): Promise<boolean> {
  return exists(getFilePath(path));
}

export async function deletePhoto(path: string): Promise<void> {
  const filePath = getFilePath(path);
  if (await exists(filePath)) await unlink(filePath);
}
