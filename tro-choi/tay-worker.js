// Luồng chạy nền nhận diện tay (MediaPipe Hand Landmarker): tách khỏi luồng vẽ game cho hình mượt.
// Nhận ảnh (ImageBitmap) từ trang, trả về toạ độ các khớp tay. Chạy dạng worker thường (classic).
let lm = null;
self.onmessage = async (e) => {
  const d = e.data;
  if (d.type === 'init') {
    try {
      // worker thường (không phải module) để thư viện tự nạp được phần wasm bằng importScripts
      self.exports = {}; self.module = {exports: self.exports};
      importScripts(d.base + '/vision_bundle.cjs');
      const mp = self.exports;
      const fs = await mp.FilesetResolver.forVisionTasks(d.base + '/wasm');
      const opts = (dev) => ({
        baseOptions: {modelAssetPath: d.model, delegate: dev},
        canvas: dev === 'GPU' && typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : undefined,
        runningMode: 'VIDEO', numHands: 2,
        minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5,
      });
      try { lm = await mp.HandLandmarker.createFromOptions(fs, opts('GPU')); }
      catch (err) { lm = await mp.HandLandmarker.createFromOptions(fs, opts('CPU')); }
      self.postMessage({type: 'ready'});
    } catch (err) {
      self.postMessage({type: 'error', msg: String(err && err.message || err)});
    }
    return;
  }
  if (d.type === 'frame') {
    let landmarks = [];
    try { landmarks = lm ? (lm.detectForVideo(d.bmp, d.t).landmarks || []) : []; } catch (err) {}
    try { d.bmp.close(); } catch (err) {}
    self.postMessage({type: 'res', landmarks});
  }
};
