using UnityEngine;

namespace AshgabatOpenWorld.Core
{
    /// <summary>Minimal runtime entry point for the Phase 1 bootstrap scene.</summary>
    public sealed class GameBootstrap : MonoBehaviour
    {
        private void Awake()
        {
            Application.targetFrameRate = 60;
            Screen.sleepTimeout = SleepTimeout.NeverSleep;
            Debug.Log("Ashgabat Open World: Phase 1 bootstrap initialized.");
        }
    }
}
