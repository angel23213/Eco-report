import { Directory, File, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

// El URI del selector suele pertenecer a caché. Lo copiamos a documents.
export async function conservarFoto(uriTemporal: string): Promise<string> {
  const carpeta = new Directory(Paths.document, 'evidencias');
  carpeta.create({ idempotent: true, intermediates: true });

  const extension = uriTemporal.match(/\.(jpg|jpeg|png|heic|webp)(?:\?|$)/i)?.[1]?.toLowerCase() ?? 'jpg';
  const destino = new File(carpeta, `${Crypto.randomUUID()}.${extension}`);
  await new File(uriTemporal).copy(destino);
  return destino.uri;
}
