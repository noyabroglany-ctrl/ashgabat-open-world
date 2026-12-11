using UnityEngine;
using UnityEngine.UI;
namespace AshgabatOpenWorld.UI
{
    public sealed class FPSCounter : MonoBehaviour
    {
        [SerializeField] private Text fpsLabel;
        [SerializeField, Min(0.1f)] private float refreshInterval = 0.35f;
        private float elapsed;
        private int frames;
        private void Update()
        {
            elapsed += Time.unscaledDeltaTime;
            frames++;
            if (elapsed < refreshInterval) return;
            if (fpsLabel != null) fpsLabel.text = "FPS: " + Mathf.RoundToInt(frames / Mathf.Max(elapsed, 0.0001f));
            elapsed = 0f;
            frames = 0;
        }
        public void SetLabel(Text label) => fpsLabel = label;
    }
}
