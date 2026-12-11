using UnityEngine;
namespace AshgabatOpenWorld.Player
{
    [DisallowMultipleComponent, RequireComponent(typeof(PlayerMovement)), RequireComponent(typeof(PlayerAnimationController))]
    public sealed class PlayerController : MonoBehaviour
    {
        public PlayerMovement Movement { get; private set; }
        public PlayerAnimationController Animation { get; private set; }
        private void Awake()
        {
            Movement = GetComponent<PlayerMovement>();
            Animation = GetComponent<PlayerAnimationController>();
        }
    }
}
