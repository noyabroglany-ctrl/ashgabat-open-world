using UnityEngine;
using UnityEngine.EventSystems;
namespace AshgabatOpenWorld.UI
{
    public sealed class MobileJoystick : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IDragHandler
    {
        [SerializeField] private RectTransform background;
        [SerializeField] private RectTransform handle;
        [SerializeField, Range(0.2f, 1f)] private float handleRange = 0.65f;
        public Vector2 Input { get; private set; }

        private void Awake()
        {
            if (background == null) background = transform as RectTransform;
            if (handle == null && transform.childCount > 0) handle = transform.GetChild(0) as RectTransform;
        }

        public void OnPointerDown(PointerEventData e) => OnDrag(e);
        public void OnDrag(PointerEventData e)
        {
            if (background == null || handle == null) return;
            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(background, e.position,
                e.pressEventCamera, out Vector2 local)) return;
            Vector2 half = background.rect.size * 0.5f;
            Vector2 value = new Vector2(half.x > 0f ? local.x / half.x : 0f,
                half.y > 0f ? local.y / half.y : 0f);
            Input = Vector2.ClampMagnitude(value, 1f);
            handle.anchoredPosition = Input * (Mathf.Min(half.x, half.y) * handleRange);
        }
        public void OnPointerUp(PointerEventData e)
        {
            Input = Vector2.zero;
            if (handle != null) handle.anchoredPosition = Vector2.zero;
        }
    }
}
