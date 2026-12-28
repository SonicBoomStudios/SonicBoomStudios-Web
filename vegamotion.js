function recommendPath() {
  const reasons = [];
  if ($('#camera').value === 'moving') reasons.push('MediaPipe handles camera movement and cuts, though the pose can drift.');
  if ($('#duration').value === 'long') reasons.push('GEM-X accepts only 60 seconds at a time. MediaPipe can process the full range.');
  if ($('#priority').value === 'face') reasons.push('MediaPipe reads 52 facial channels. Use a closer shot and a character with a face rig.');
  if ($('#priority').value === 'quick') reasons.push('MediaPipe is a lighter setup for a first pass and extracts motion on the CPU.');
  $('#path-name').textContent = reasons.length ? 'MediaPipe' : 'GEM-X';
  $('#reason').textContent = reasons.join(' ') || 'For a short, uninterrupted shot with a stationary camera, GEM-X estimates depth and foot placement more accurately.';
  $('#hardware').textContent = reasons.length ? 'CPU extraction · Vulkan editor' : 'DirectX 12 GPU · About 10 GB extra storage';
}
$('.vm-guide').addEventListener('change', recommendPath);
window.addEventListener('pageshow', recommendPath);
$('#setup button').addEventListener('click', () => {
  if (!form.elements.subject.value) form.elements.subject.value = 'VegaMotion inquiry';
});
