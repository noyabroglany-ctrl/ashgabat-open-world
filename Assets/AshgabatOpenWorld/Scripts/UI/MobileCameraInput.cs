using UnityEngine;
using UnityEngine.EventSystems;
namespace AshgabatOpenWorld.UI
{
    public sealed class MobileCameraInput : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IDragHandler
    {
        private Vector2 accumulatedDelta;
        private int activePointerId = int.MinValue;
        public void OnPointerDown(PointerEventData e) { activePointerId = e.pointerId; accumulatedDelta = Vector2.zero; }
        public void OnDrag(PointerEventData e)
        {
            if (e.pointerId == activePointerId) accumulatedDelta += e.delta;
        }
        public void OnPointerUp(PointerEventData e)
        {
            if (e.pointerId == activePointerId) activePointerId = int.MinValue;
        }
        public Vector2 ConsumeDelta()
        {
            Vector2 value = accumulatedDelta;
            accumulatedDelta = Vector2.zero;
            return value;
        }
    }
}
