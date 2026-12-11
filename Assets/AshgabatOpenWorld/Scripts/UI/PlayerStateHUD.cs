using UnityEngine;
using UnityEngine.UI;
using AshgabatOpenWorld.Player;
namespace AshgabatOpenWorld.UI
{
    public sealed class PlayerStateHUD : MonoBehaviour
    {
        [SerializeField] private PlayerMovement player;
        [SerializeField] private Text stateLabel;
        private void Start()
        {
            if (player == null) player = FindFirstObjectByType<PlayerMovement>();
            if (player != null) { player.StateChanged += OnStateChanged; OnStateChanged(player.MovementState); }
        }
        private void OnDestroy()
        {
            if (player != null) player.StateChanged -= OnStateChanged;
        }
        private void OnStateChanged(string state)
        {
            if (stateLabel != null) stateLabel.text = "State: " + state;
        }
    }
}
