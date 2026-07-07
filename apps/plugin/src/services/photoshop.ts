/* eslint-disable @typescript-eslint/no-var-requires */
declare const require: any;

/**
 * Helper to export the active Photoshop document as a PNG Blob.
 */
export async function exportActiveDocumentAsBlob(): Promise<Blob> {
  const { app } = require('photoshop');
  
  if (!app || !app.activeDocument) {
    throw new Error('Không có tài liệu nào đang mở trong Photoshop. Vui lòng mở hoặc tạo một tài liệu mới.');
  }

  const { localFileSystem, formats } = require('uxp').storage;
  const tempFolder = await localFileSystem.getTemporaryFolder();
  const tempFile = await tempFolder.createFile('temp-input.png', { overwrite: true });

  // Save copy of document as PNG using Photoshop UXP saveAs
  await app.activeDocument.saveAs.png(tempFile, {
    copy: true,
  });

  // Read the saved PNG file into ArrayBuffer
  const arrayBuffer = await tempFile.read({ format: formats.binary });
  
  // Return file as Binary Blob
  return new Blob([arrayBuffer], { type: 'image/png' });
}

/**
 * Downloads a completed AI image from URL and places it as a new layer in Photoshop.
 */
export async function importImageAsLayer(outputImageUrl: string): Promise<void> {
  const { app, action } = require('photoshop');
  
  if (!app || !app.activeDocument) {
    throw new Error('Không tìm thấy tài liệu Photoshop đang mở để chèn kết quả AI.');
  }

  // 1. Download the output image
  const response = await fetch(outputImageUrl);
  if (!response.ok) {
    throw new Error(`Tải ảnh AI thất bại: ${response.statusText}`);
  }
  const buffer = await response.arrayBuffer();

  // 2. Save the buffer to a temporary file locally
  const { localFileSystem, formats } = require('uxp').storage;
  const tempFolder = await localFileSystem.getTemporaryFolder();
  const tempOutputFile = await tempFolder.createFile('temp-output.png', { overwrite: true });
  await tempOutputFile.write(buffer, { format: formats.binary });

  // 3. Place the file as a new layer using Photoshop BatchPlay
  await action.batchPlay([
    {
      _obj: 'placeEvent',
      ID: 1,
      null: {
        _path: tempOutputFile.nativePath,
        _kind: 'local',
      },
      freeTransformCenterState: {
        _enum: 'quadCenterState',
        _value: 'QCSaverage',
      },
      offset: {
        _obj: 'offset',
        horizontal: {
          _unit: 'pixelsUnit',
          _double: 0,
        },
        vertical: {
          _unit: 'pixelsUnit',
          _double: 0,
        },
      },
    },
  ], {});
}
