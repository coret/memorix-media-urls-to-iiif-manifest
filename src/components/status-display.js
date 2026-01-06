/**
 * Status display component
 */

let statusContainer = null;
let progressBar = null;
let progressText = null;
let messageList = null;

/**
 * Initialize status display component
 * @param {HTMLElement} container - Container element
 * @returns {{updateStatus: Function, setProgress: Function, clear: Function}}
 */
export function initStatusDisplay(container) {
  const heading = document.createElement('h3');
  heading.textContent = 'Status';

  const wrapper = document.createElement('div');
  wrapper.className = 'status-display-wrapper';
  wrapper.style.display = 'none'; // Hidden by default

  // Progress bar
  const progressWrapper = document.createElement('div');
  progressWrapper.className = 'progress-wrapper';

  progressBar = document.createElement('div');
  progressBar.className = 'progress-bar';

  const progressFill = document.createElement('div');
  progressFill.className = 'progress-fill';
  progressBar.appendChild(progressFill);

  progressText = document.createElement('div');
  progressText.className = 'progress-text';
  progressText.textContent = '0 / 0';

  progressWrapper.appendChild(progressBar);
  progressWrapper.appendChild(progressText);

  // Message list
  messageList = document.createElement('div');
  messageList.className = 'message-list';

  wrapper.appendChild(progressWrapper);
  wrapper.appendChild(messageList);

  container.appendChild(heading);
  container.appendChild(wrapper);

  statusContainer = wrapper;

  /**
   * Update status with a message
   * @param {string} message - Status message
   * @param {string} type - Message type ('info', 'success', 'error', 'warning')
   */
  function updateStatus(message, type = 'info') {
    const messageEl = document.createElement('div');
    messageEl.className = `status-message status-${type}`;
    messageEl.textContent = message;

    messageList.appendChild(messageEl);

    // Auto-scroll to bottom
    messageList.scrollTop = messageList.scrollHeight;

    // Show container if hidden
    if (statusContainer.style.display === 'none') {
      statusContainer.style.display = 'block';
    }
  }

  /**
   * Set progress bar
   * @param {number} current - Current progress
   * @param {number} total - Total items
   */
  function setProgress(current, total) {
    const percentage = total > 0 ? (current / total) * 100 : 0;
    const progressFill = progressBar.querySelector('.progress-fill');
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${current} / ${total}`;

    // Show container if hidden
    if (statusContainer.style.display === 'none') {
      statusContainer.style.display = 'block';
    }
  }

  /**
   * Clear all status messages and hide container
   */
  function clear() {
    messageList.innerHTML = '';
    const progressFill = progressBar.querySelector('.progress-fill');
    progressFill.style.width = '0%';
    progressText.textContent = '0 / 0';
    statusContainer.style.display = 'none';
  }

  return {
    updateStatus,
    setProgress,
    clear
  };
}
