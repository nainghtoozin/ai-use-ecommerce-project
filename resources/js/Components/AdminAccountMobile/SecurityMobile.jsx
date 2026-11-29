import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { PasswordStrength, PasswordRequirements, passwordMeetsPolicy } from '@/Pages/Admin/Profile';

export default function SecurityMobile({ passwordForm, submitPassword, showCurrentPassword, setShowCurrentPassword, showNewPassword, setShowNewPassword, showConfirmPassword, setShowConfirmPassword }) {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Change Password</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Keep your account secure</p>
                    </div>
                </div>
            </div>
            <form onSubmit={submitPassword} className="p-4 space-y-4">
                <div>
                    <label htmlFor="m_current_password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            id="m_current_password"
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={passwordForm.data.current_password}
                            onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            autoComplete="current-password"
                            required
                        />
                        <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {passwordForm.errors.current_password && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{passwordForm.errors.current_password}</p>}
                </div>

                <div>
                    <label htmlFor="m_password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            id="m_password"
                            type={showNewPassword ? 'text' : 'password'}
                            value={passwordForm.data.password}
                            onChange={(e) => passwordForm.setData('password', e.target.value)}
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            autoComplete="new-password"
                            required
                        />
                        <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    <PasswordStrength password={passwordForm.data.password} />
                    <PasswordRequirements password={passwordForm.data.password} />
                    {passwordForm.errors.password && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{passwordForm.errors.password}</p>}
                </div>

                <div>
                    <label htmlFor="m_password_confirmation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            id="m_password_confirmation"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            autoComplete="new-password"
                            required
                        />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {passwordForm.data.password_confirmation.length > 0 && passwordForm.data.password !== passwordForm.data.password_confirmation && (
                        <p className="text-red-500 dark:text-red-400 text-xs mt-1">Passwords do not match.</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={passwordForm.processing || !passwordMeetsPolicy(passwordForm.data.password) || passwordForm.data.password.length === 0 || passwordForm.data.password !== passwordForm.data.password_confirmation}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 text-sm font-medium transition-colors shadow-sm"
                >
                    {passwordForm.processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                    {passwordForm.processing ? 'Updating...' : 'Update Password'}
                </button>
            </form>
        </div>
    );
}