const video = () => {
  const video = document.getElementById('videoElement');
  const btn = document.getElementById('playBtn');

  // клик по кнопке — запуск
  btn.addEventListener('click', () => {
    video.play();
    btn.style.display = 'none';
  });

  // клик по видео — пауза
  video.addEventListener('click', () => {
    if (!video.paused) {
      video.pause();
      btn.style.display = 'block';
    }
  });

  // при окончании видео — вернуть кнопку
  video.addEventListener('ended', () => {
    btn.style.display = 'block';
  });
}

export default video;