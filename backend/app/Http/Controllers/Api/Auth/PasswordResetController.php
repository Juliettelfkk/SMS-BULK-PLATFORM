<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
class PasswordResetController extends Controller

{

    public function sendResetLink(Request $request)
{
    // Step 1: Validate the email format (validation.php)
    $validator = Validator::make($request->all(), [
        'email' => 'required|email', // Only checks for email format
    ]);

    if ($validator->fails()) {
        // Return validation.php message for invalid email format
        return response()->json(['error' => $validator->errors()], 422);
    }

    // heck if email exists in the database (password.php)
    if (!User::where('email', $request->email)->exists()) {
        // Return password.php 'user' message for non-existent email
        return response()->json(['error' => __('passwords.user')], 404);
    }

    //Send password reset link if validation passes
    $status = Password::sendResetLink($request->only('email'));

    return $status === Password::RESET_LINK_SENT
        ? response()->json(['message' => __('passwords.sent')])
        : response()->json(['error' => 'Unable to send reset link'], 400);
}


    public function reset(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'token' => 'required',
            'email' => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user , $password){
                $user->password = $password;
                $user->save();
            }
        ) ;
        
        return $status === Password::PASSWORD_RESET
            ? response()->json(['message' => 'Password reset successfully'])
            : response()->json(['error' => 'Unable to reset password ' . $status], 400);
    }
}
