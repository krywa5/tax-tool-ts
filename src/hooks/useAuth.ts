import { useCallback, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useMutation } from "@tanstack/react-query";
import { AppContext } from "contexts/AppContext";
import { firebaseLogin } from "infrastructure/services/firebase/actions/firebaseLogin";
import { firebaseLogout } from "infrastructure/services/firebase/actions/firebaseLogout";
import { isFirebaseError } from "infrastructure/services/firebase/firebase.service";
import { PATHS } from "routing/paths";

interface SignInCredentials {
  email: string;
  password: string;
}

interface AuthViewModel {
  signIn: (email: string, password: string) => void;
  isSignInPending: boolean;
  signOut: () => void;
  isSignOutPending: boolean;
}

export function useAuth(): AuthViewModel {
  const { setUser } = useContext(AppContext);
  const navigate = useNavigate();

  const { mutate: mutateSignIn, isPending: isSignInPending } = useMutation({
    mutationFn: async ({ email, password }: SignInCredentials) =>
      await firebaseLogin(email, password),
    onSuccess: (response) => {
      toast.success("Zalogowano pomyślnie");
      navigate(PATHS.home);
      setUser(response.user);
    },
    onError: (error) => {
      if (isFirebaseError(error)) {
        toast.error(error.message);
      } else {
        toast.error("Błąd logowania");
      }
      console.error(error);
    },
  });

  const { mutate: mutateSignOut, isPending: isSignOutPending } = useMutation({
    mutationFn: firebaseLogout,
    onSuccess: () => {
      setUser(null);
      toast.info("Wylogowano pomyślnie", {
        toastId: "user-signed-out-toast-success",
      });
      navigate(PATHS.loginPage);
    },
    onError: (error) => {
      if (isFirebaseError(error)) {
        toast.error(error.message);
      } else {
        toast.error("Wystąpił błąd podczas wylogowywania", {
          toastId: "user-signed-out-toast-error",
        });
      }
      console.error(error);
    },
  });

  const signIn = useCallback(
    (email: string, password: string) => {
      mutateSignIn({ email, password });
    },
    [mutateSignIn],
  );

  const signOut = useCallback(() => {
    mutateSignOut();
  }, [mutateSignOut]);

  return {
    signIn,
    isSignInPending,
    signOut,
    isSignOutPending,
  };
}
