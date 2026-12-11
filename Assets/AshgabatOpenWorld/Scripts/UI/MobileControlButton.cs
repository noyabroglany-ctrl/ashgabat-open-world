using UnityEngine;
using UnityEngine.EventSystems;
namespace AshgabatOpenWorld.UI
{
    public sealed class MobileControlButton : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IPointerExitHandler
    {
        public bool IsHeld { get; private set; }
        private bool pressedThisFrame;
        public void OnPointerDown(PointerEventData e) { IsHeld = true; pressedThisFrame = true; }
        public void OnPointerUp(PointerEventData e) => IsHeld = false;
        public void OnPointerExit(PointerEventData e) => IsHeld = false;
        public bool ConsumePress()
        {
            bool result = pressedThisFrame;
            pressedThisFrame = false;
            return result;
        }
    }
}
