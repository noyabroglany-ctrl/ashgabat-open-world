using UnityEngine;
using UnityEngine.UI;
namespace AshgabatOpenWorld.UI
{
    public sealed class GamePauseController : MonoBehaviour
    {
        [SerializeField] private GameObject pausePanel;
        [SerializeField] private Button pauseButton;
        [SerializeField] private Button resumeButton;
        private bool isPaused;
        private void Awake()
        {
            if (pauseButton != null) pauseButton.onClick.AddListener(TogglePause);
            if (resumeButton != null) resumeButton.onClick.AddListener(Resume);
            SetPaused(false);
        }
        private void OnDestroy()
        {
            if (pauseButton != null) pauseButton.onClick.RemoveListener(TogglePause);
            if (resumeButton != null) resumeButton.onClick.RemoveListener(Resume);
        }
        public void TogglePause() => SetPaused(!isPaused);
        public void Resume() => SetPaused(false);
        private void SetPaused(bool paused)
        {
            isPaused = paused;
            Time.timeScale = paused ? 0f : 1f;
            if (pausePanel != null) pausePanel.SetActive(paused);
        }
    }
}
