using UnityEngine;
namespace AshgabatOpenWorld.Player
{
    [RequireComponent(typeof(Animator)), RequireComponent(typeof(PlayerMovement))]
    public sealed class PlayerAnimationController : MonoBehaviour
    {
        private static readonly int SpeedHash = Animator.StringToHash("Speed");
        private static readonly int GroundedHash = Animator.StringToHash("Grounded");
        private static readonly int VerticalSpeedHash = Animator.StringToHash("VerticalSpeed");
        [SerializeField] private Animator animator;
        [SerializeField] private PlayerMovement movement;
        [SerializeField, Min(0.01f)] private float dampTime = 0.12f;

        private void Awake()
        {
            if (animator == null) animator = GetComponentInChildren<Animator>();
            if (movement == null) movement = GetComponent<PlayerMovement>();
            if (animator != null) animator.applyRootMotion = false;
        }

        private void Update()
        {
            if (animator == null || movement == null) return;
            animator.SetFloat(SpeedHash, movement.HorizontalSpeed, dampTime, Time.deltaTime);
            animator.SetBool(GroundedHash, movement.IsGrounded);
            animator.SetFloat(VerticalSpeedHash, movement.VerticalSpeed);
        }
    }
}
