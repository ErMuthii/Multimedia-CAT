/**
 * Save Our Wildlife - Interactive Video Controller
 * 
 * Handles the custom interaction logic for the video player:
 * - Toggles play/pause state.
 * - Shows/hides the video player.
 * - Synchronizes with native browser video controls for maximum accessibility.
 */

document.addEventListener('DOMContentLoaded', () => {
  const video = document.getElementById('wildlife-video');
  const videoWrapper = document.getElementById('video-wrapper');
  const toggleBtn = document.getElementById('toggle-video-btn');
  const btnText = toggleBtn.querySelector('.btn-text');
  const btnIcon = toggleBtn.querySelector('.btn-icon');
  
  // Status announcement for screen readers (aria-live)
  const statusAnnouncer = document.getElementById('status-announcer');

  /**
   * Updates the button text, icon, and ARIA attributes based on playback state
   * @param {boolean} isPlaying - Whether the video is currently playing
   * @param {boolean} isHidden - Whether the video is currently hidden
   */
  function updateUIState(isPlaying, isHidden) {
    if (isPlaying) {
      btnText.textContent = 'Pause & Hide Video';
      btnIcon.textContent = '⏸';
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'Pause playback and hide the wildlife video');
      if (statusAnnouncer) {
        statusAnnouncer.textContent = 'Wildlife video is now playing and visible.';
      }
    } else {
      btnText.textContent = isHidden ? 'Show & Play Video' : 'Play Video';
      btnIcon.textContent = '▶';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', isHidden ? 'Show the wildlife video and start playback' : 'Start playing the wildlife video');
      if (statusAnnouncer) {
        statusAnnouncer.textContent = isHidden 
          ? 'Wildlife video is paused and hidden.' 
          : 'Wildlife video is paused and visible.';
      }
    }
  }

  /**
   * Toggles the video play/pause and visibility states
   */
  function handleToggle() {
    // A video is playing if it is not paused, not ended, and has enough data (readyState > 2)
    const isPlaying = !video.paused && !video.ended && video.readyState > 2;

    if (isPlaying) {
      // 1. If playing: pause it and hide it
      video.pause();
      videoWrapper.classList.add('hidden');
      updateUIState(false, true);
    } else {
      // 2. If not playing: show it and play it
      videoWrapper.classList.remove('hidden');
      
      // Attempt to play (handles browser autoplay policies which require user interaction first)
      video.play().then(() => {
        updateUIState(true, false);
      }).catch(error => {
        console.warn('Playback prevented by browser policy. Video shown but user interaction required to play.', error);
        // Fallback state: shown but paused
        updateUIState(false, false);
      });
    }
  }

  // Event Listeners
  toggleBtn.addEventListener('click', handleToggle);

  // Sync state if user uses native video controls (e.g. play/pause/spacebar on the video element itself)
  video.addEventListener('play', () => {
    // If it was hidden, make sure it is visible when played natively
    if (videoWrapper.classList.contains('hidden')) {
      videoWrapper.classList.remove('hidden');
    }
    updateUIState(true, false);
  });

  video.addEventListener('pause', () => {
    // When paused natively, we keep it visible but update the button state
    const isHidden = videoWrapper.classList.contains('hidden');
    updateUIState(false, isHidden);
  });

  video.addEventListener('ended', () => {
    // When video ends, update button to play again
    const isHidden = videoWrapper.classList.contains('hidden');
    updateUIState(false, isHidden);
  });
});
