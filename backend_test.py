import requests
import sys
import json
from datetime import datetime, timezone

class EWMAPITester:
    def __init__(self, base_url="https://ewm-platform.preview.emergentagent.com"):
        self.base_url = base_url + "/api"
        self.token = None
        self.admin_token = None
        self.test_user_uid = None
        self.test_earning_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        token = self.admin_token if use_admin else self.token
        if token:
            test_headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, {"message": "No JSON response"}
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code} - {response.text[:100]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration with auto UID generation"""
        # Try with a unique phone number
        import time
        unique_phone = f"98765432{str(int(time.time()))[-2:]}"
        
        test_data = {
            "name": "Test User EWM",
            "phone": unique_phone,
            "telegram": "@testuser_new",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Registration (New)",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if success and 'token' in response and 'user' in response:
            self.token = response['token']
            self.test_user_uid = response['user']['uid']
            # Verify UID format starts with EWM
            if not response['user']['uid'].startswith('EWM'):
                self.log_test("UID Format Validation", False, f"UID should start with EWM, got: {response['user']['uid']}")
            else:
                self.log_test("UID Format Validation", True)
            return True
        else:
            # Try login if registration fails (user might already exist)
            self.log_test("Fallback to Login", True, "Trying login for existing test user")
            return self.test_user_login_existing()

    def test_admin_registration(self):
        """Test admin registration (phone: 9999999999) or login if exists"""
        admin_data = {
            "name": "Admin User",
            "phone": "9999999999",
            "telegram": "@admin",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Registration (New)",
            "POST",
            "auth/register",
            200,
            data=admin_data
        )
        
        if success and response.get('user', {}).get('isAdmin'):
            self.admin_token = response['token']
            self.log_test("Admin Role Assignment", True)
            return True
        else:
            # Try admin login if registration fails
            self.log_test("Fallback to Admin Login", True, "Trying login for existing admin")
            return self.test_admin_login()

    def test_user_login_existing(self):
        """Test login for existing test user"""
        login_data = {
            "phone": "9876543210", 
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Login (Existing)",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.test_user_uid = response.get('user', {}).get('uid')
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        login_data = {
            "phone": "9876543210",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        login_data = {
            "phone": "9999999999",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.admin_token = response['token']
            return True
        return False

    def test_user_profile(self):
        """Test getting user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "user/profile",
            200
        )
        return success

    def test_user_dashboard(self):
        """Test user dashboard data"""
        success, response = self.run_test(
            "Get User Dashboard",
            "GET",
            "user/dashboard",
            200
        )
        
        if success:
            required_fields = ['lifetimeEarning', 'todayIncome', 'yesterdayIncome', 'pendingIncome']
            for field in required_fields:
                if field not in response:
                    self.log_test(f"Dashboard Field: {field}", False, "Missing field")
                else:
                    self.log_test(f"Dashboard Field: {field}", True)
        
        return success

    def test_user_earnings(self):
        """Test getting user earnings"""
        success, response = self.run_test(
            "Get User Earnings",
            "GET",
            "user/earnings",
            200
        )
        return success

    def test_user_reports(self):
        """Test user reports with different filters"""
        # Test all reports
        success, _ = self.run_test(
            "Get Reports - All",
            "GET",
            "user/reports",
            200
        )
        
        # Test daily filter
        success2, _ = self.run_test(
            "Get Reports - Daily",
            "GET",
            "user/reports?filter_type=daily",
            200
        )
        
        # Test monthly filter
        success3, _ = self.run_test(
            "Get Reports - Monthly",
            "GET",
            "user/reports?filter_type=monthly",
            200
        )
        
        return success and success2 and success3

    def test_admin_dashboard(self):
        """Test admin dashboard"""
        success, response = self.run_test(
            "Admin Dashboard",
            "GET",
            "admin/dashboard",
            200,
            use_admin=True
        )
        
        if success:
            required_fields = ['totalUsers', 'totalEarningsAdded', 'totalPendingPayment', 'totalPaidAmount', 'todayTotalPayable']
            for field in required_fields:
                if field not in response:
                    self.log_test(f"Admin Dashboard Field: {field}", False, "Missing field")
                else:
                    self.log_test(f"Admin Dashboard Field: {field}", True)
        
        return success

    def test_admin_users(self):
        """Test getting all users (admin only)"""
        success, response = self.run_test(
            "Admin Get All Users",
            "GET",
            "admin/users",
            200,
            use_admin=True
        )
        return success

    def test_admin_add_earning(self):
        """Test admin adding earning for user"""
        if not self.test_user_uid:
            self.log_test("Admin Add Earning", False, "No test user UID available")
            return False
            
        earning_data = {
            "userId": self.test_user_uid,
            "type": "Gmail",
            "amount": 100.0,
            "date": datetime.now(timezone.utc).isoformat()
        }
        
        success, response = self.run_test(
            "Admin Add Earning",
            "POST",
            "admin/earnings",
            200,
            data=earning_data,
            use_admin=True
        )
        
        if success and 'earning' in response:
            self.test_earning_id = response['earning']['id']
        
        return success

    def test_admin_get_earnings(self):
        """Test admin getting all earnings"""
        success, response = self.run_test(
            "Admin Get All Earnings",
            "GET",
            "admin/earnings",
            200,
            use_admin=True
        )
        return success

    def test_admin_process_payment(self):
        """Test admin processing payment"""
        if not self.test_user_uid or not self.test_earning_id:
            self.log_test("Admin Process Payment", False, "Missing user UID or earning ID")
            return False
            
        payment_data = {
            "userId": self.test_user_uid,
            "earningIds": [self.test_earning_id]
        }
        
        success, response = self.run_test(
            "Admin Process Payment",
            "POST",
            "admin/pay",
            200,
            data=payment_data,
            use_admin=True
        )
        return success

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting EWM API Testing...")
        print(f"🔗 API Base URL: {self.base_url}")
        print("=" * 50)
        
        # Test user registration and authentication
        if self.test_user_registration():
            self.test_user_login()
            self.test_user_profile()
            self.test_user_dashboard()
            self.test_user_earnings()
            self.test_user_reports()
        
        # Test admin functionality
        if self.test_admin_registration():
            self.test_admin_login()
            self.test_admin_dashboard()
            self.test_admin_users()
            self.test_admin_add_earning()
            self.test_admin_get_earnings()
            self.test_admin_process_payment()
        
        # Print summary
        print("=" * 50)
        print(f"📊 Tests completed: {self.tests_passed}/{self.tests_run}")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        # Print failed tests details
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print("\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return success_rate >= 80

def main():
    tester = EWMAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())