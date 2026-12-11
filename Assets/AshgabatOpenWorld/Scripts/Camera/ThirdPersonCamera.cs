using UnityEngine;
using AshgabatOpenWorld.UI;
namespace AshgabatOpenWorld.CameraSystem
{
    public sealed class ThirdPersonCamera : MonoBehaviour
    {
        [SerializeField] private Transform target;
        [SerializeField] private MobileCameraInput touchInput;
        [SerializeField] private Vector3 targetOffset = new Vector3(0f, 0.15f, 0f);
        [SerializeField, Min(0.1f)] private float distance = 4.2f;
        [SerializeField, Min(0.1f)] private float minDistance = 0.65f;
        [SerializeField] private float sensitivity = 0.12f;
        [SerializeField] private float minPitch = -30f;
        [SerializeField] private float maxPitch = 65f;
        [SerializeField, Min(0f)] private float positionSmooth = 16f;
        [SerializeField, Min(0.01f)] private float collisionRadius = 0.2f;
        [SerializeField] private LayerMask collisionMask = ~0;
        private float yaw;
        private float pitch = 12f;
        private float currentDistance;
        private readonly RaycastHit[] collisionHits = new RaycastHit[12];

        public float Sensitivity { get => sensitivity; set => sensitivity = Mathf.Clamp(value, 0.02f, 0.5f); }

        private void Start()
        {
            currentDistance = distance;
            if (target != null) yaw = target.eulerAngles.y;
        }

        private void LateUpdate()
        {
            if (target == null) return;
            Vector2 look = touchInput != null ? touchInput.ConsumeDelta() : Vector2.zero;
#if UNITY_EDITOR || UNITY_STANDALONE
            if (Input.GetMouseButton(1))
                look += new Vector2(Input.GetAxis("Mouse X"), Input.GetAxis("Mouse Y")) * 18f;
#endif
            yaw += look.x * sensitivity;
            pitch = Mathf.Clamp(pitch - look.y * sensitivity, minPitch, maxPitch);
            Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 focus = target.position + targetOffset;
            Vector3 ray = -rotation * Vector3.forward;
            float desiredDistance = distance;

            int hitCount = Physics.SphereCastNonAlloc(focus, collisionRadius, ray, collisionHits,
                distance, collisionMask, QueryTriggerInteraction.Ignore);
            float nearest = distance;
            Transform playerRoot = target.root;
            for (int i = 0; i < hitCount; i++)
            {
                Transform hitTransform = collisionHits[i].transform;
                if (hitTransform == playerRoot || hitTransform.IsChildOf(playerRoot)) continue;
                if (collisionHits[i].distance < nearest) nearest = collisionHits[i].distance;
            }
            if (nearest < distance)
                desiredDistance = Mathf.Clamp(nearest - 0.08f, minDistance, distance);

            currentDistance = Mathf.MoveTowards(currentDistance, desiredDistance,
                Time.deltaTime * (desiredDistance < currentDistance ? 30f : 3f));
            Vector3 desiredPosition = focus + ray * currentDistance;
            transform.position = Vector3.Lerp(transform.position, desiredPosition,
                1f - Mathf.Exp(-positionSmooth * Time.deltaTime));
            transform.rotation = rotation;
        }

        public void SetTarget(Transform newTarget) => target = newTarget;
    }
}
