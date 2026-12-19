// utils/alerts.js
// Small messages (toasts) and "Are you sure?" boxes, made with SweetAlert2.

import Swal from "sweetalert2";

const toast = Swal.mixin({
  toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: false,
});

export const showSuccess = (title) => toast.fire({ icon: "success", title, iconColor: "#23593d" });
export const showError = (title) => toast.fire({ icon: "error", title, iconColor: "#bc4945", timer: 4000 });

// Returns true when the user clicks the confirm button
export async function confirmAction(text, confirmText = "Yes", isDanger = true) {
  const result = await Swal.fire({
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",
    reverseButtons: true,
    buttonsStyling: false,
    width: 420,
    customClass: {
      confirmButton: `btn ${isDanger ? "btn-error" : "btn-primary"} mx-1`,
      cancelButton: "btn btn-line mx-1",
    },
  });
  return result.isConfirmed;
}
