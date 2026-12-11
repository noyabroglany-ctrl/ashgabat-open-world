using System;
using UnityEngine;
using AshgabatOpenWorld.UI;
namespace AshgabatOpenWorld.Player
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class PlayerMovement : MonoBehaviour
    {
        [Header("Movement")]
        [SerializeField, Min(0.1f)] private float walkSpeed = 3.2f;
        [SerializeField, Min(0.1f)] private float runSpeed = 5.8f;
        [SerializeField, Min(0.1f)] private float jumpHeight = 1.25f;
        [SerializeField] private float gravity = -22f;
        [SerializeField, Range(0f, 1f)] private float airControl = 0.35f;
        [SerializeField, Min(0f)] private float rotationSharpness = 14f;
        [Header("Grounding")]
        [SerializeField] private Transform groundCheck;
        [SerializeField, Min(0.01f)] private float groundRadius = 0.22f;
        [SerializeField] private LayerMask groundMask = ~0;
        [Header("Mobile input")]
        public MobileJoystick joystick;
        public MobileControlButton runButton;
        public MobileControlButton jumpButton;
        public MobileControlButton actionButton;

        private CharacterController characterController;
        private Transform cameraTransform;
        private Vector3 verticalVelocity;
        private Vector2 moveInput;
        private bool jumpQueued;

        public float HorizontalSpeed { get; private set; }
        public float VerticalSpeed => verticalVelocity.y;
        public bool IsGrounded { get; private set; }
        public bool IsRunning { get; private set; }
        public string MovementState { get; private set; } = "Idle";
        public event Action<string> StateChanged;

        private void Awake()
        {
            characterController = GetComponent<CharacterController>();
            if (Camera.main != null) cameraTransform = Camera.main.transform;
        }

        private void Update()
        {
            if (Time.timeScale == 0f) return;
            ReadInput();
            UpdateGroundedState();
            MoveCharacter();
            UpdateMovementState();
            if (actionButton != null && actionButton.ConsumePress())
                Debug.Log("Action pressed: interaction is reserved for a later stage.");
        }

        private void ReadInput()
        {
            Vector2 keyboard = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
            if (keyboard.sqrMagnitude > 1f) keyboard.Normalize();
            moveInput = joystick != null && joystick.Input.sqrMagnitude > 0.001f ? joystick.Input : keyboard;
            IsRunning = (runButton != null && runButton.IsHeld) || Input.GetKey(KeyCode.LeftShift);
            jumpQueued |= (jumpButton != null && jumpButton.ConsumePress()) || Input.GetKeyDown(KeyCode.Space);
        }

        private void UpdateGroundedState()
        {
            Vector3 p = groundCheck != null ? groundCheck.position : transform.position + Vector3.up * 0.12f;
            IsGrounded = Physics.CheckSphere(p, groundRadius, groundMask, QueryTriggerInteraction.Ignore)
                         || characterController.isGrounded;
            if (IsGrounded && verticalVelocity.y < 0f) verticalVelocity.y = -2f;
        }

        private void MoveCharacter()
        {
            Vector3 forward = Vector3.forward;
            Vector3 right = Vector3.right;
            if (cameraTransform == null && Camera.main != null) cameraTransform = Camera.main.transform;
            if (cameraTransform != null)
            {
                forward = Vector3.ProjectOnPlane(cameraTransform.forward, Vector3.up).normalized;
                right = Vector3.ProjectOnPlane(cameraTransform.right, Vector3.up).normalized;
            }

            Vector3 direction = forward * moveInput.y + right * moveInput.x;
            if (direction.sqrMagnitude > 1f) direction.Normalize();
            float speed = IsRunning ? runSpeed : walkSpeed;
            Vector3 horizontal = direction * speed * (IsGrounded ? 1f : airControl);

            if (direction.sqrMagnitude > 0.001f)
            {
                Quaternion target = Quaternion.LookRotation(direction, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, target, rotationSharpness * Time.deltaTime);
            }

            if (jumpQueued && IsGrounded)
            {
                verticalVelocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);
                IsGrounded = false;
            }
            jumpQueued = false;
            verticalVelocity.y += gravity * Time.deltaTime;

            CollisionFlags flags = characterController.Move((horizontal + Vector3.up * verticalVelocity.y) * Time.deltaTime);
            if ((flags & CollisionFlags.Above) != 0 && verticalVelocity.y > 0f) verticalVelocity.y = 0f;
            HorizontalSpeed = new Vector3(characterController.velocity.x, 0f, characterController.velocity.z).magnitude;
        }

        private void UpdateMovementState()
        {
            string next = !IsGrounded
                ? (verticalVelocity.y > 0.15f ? "Jump" : "Fall")
                : HorizontalSpeed < 0.12f ? "Idle" : IsRunning ? "Run" : "Walk";
            if (next == MovementState) return;
            MovementState = next;
            StateChanged?.Invoke(next);
        }

        public void SetMoveInput(Vector2 input) => moveInput = Vector2.ClampMagnitude(input, 1f);

        private void OnDrawGizmosSelected()
        {
            Vector3 p = groundCheck != null ? groundCheck.position : transform.position + Vector3.up * 0.12f;
            Gizmos.color = Color.yellow;
            Gizmos.DrawWireSphere(p, groundRadius);
        }
    }
}
