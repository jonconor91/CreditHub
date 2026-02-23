#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class CreditPlatformTester:
    def __init__(self, base_url="https://unified-credit-hub.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def log(self, message):
        """Log with timestamp"""
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        default_headers = {'Content-Type': 'application/json'}
        if self.token:
            default_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            default_headers.update(headers)

        self.tests_run += 1
        self.log(f"🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=default_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=default_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, response.text
            else:
                self.log(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    self.log(f"   Response: {response.json()}")
                except:
                    self.log(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            self.log(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_init_data(self):
        """Initialize platform data"""
        return self.run_test("Initialize Data", "POST", "init-data", 200)

    def test_login(self, username="admin", password="admin123"):
        """Test login functionality"""
        success, response = self.run_test(
            "Login",
            "POST",
            "auth/login",
            200,
            data={"username": username, "password": password}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            self.log(f"   Token acquired: {self.token[:20]}...")
            return True
        return False

    def test_auth_me(self):
        """Test current user info"""
        success, response = self.run_test("Get Current User", "GET", "auth/me", 200)
        if success:
            self.log(f"   User: {response.get('username')} ({response.get('role')})")
        return success

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)
        if success:
            self.log(f"   Applications: {response.get('total_applications', 0)}")
            self.log(f"   Stores: {response.get('total_stores', 0)}")
            self.log(f"   Users: {response.get('total_users', 0)}")
            self.log(f"   Financial Entities: {response.get('total_financial_entities', 0)}")
        return success

    def test_get_users(self):
        """Test user management endpoints"""
        return self.run_test("Get Users", "GET", "users", 200)

    def test_get_stores(self):
        """Test store endpoints"""
        success, response = self.run_test("Get Stores", "GET", "stores", 200)
        if success:
            tecnofacil_stores = [s for s in response if s.get('segment') == 'TECNOFACIL']
            max_stores = [s for s in response if s.get('segment') == 'MAX']
            self.log(f"   TECNOFACIL stores: {len(tecnofacil_stores)}")
            self.log(f"   MAX stores: {len(max_stores)}")
            self.log(f"   Total stores: {len(response)}")
            
            # Validate expected counts
            if len(tecnofacil_stores) != 170:
                self.log(f"   ⚠️  Expected 170 TECNOFACIL stores, found {len(tecnofacil_stores)}")
            if len(max_stores) != 10:
                self.log(f"   ⚠️  Expected 10 MAX stores, found {len(max_stores)}")
        return success

    def test_get_financial_entities(self):
        """Test financial entities endpoints"""
        success, response = self.run_test("Get Financial Entities", "GET", "financial-entities", 200)
        if success:
            expected_entities = ["TU CREDITO", "BANCO DE ANTIGUA", "INTERCONSUMO"]
            found_entities = [e.get('name') for e in response]
            self.log(f"   Found entities: {found_entities}")
            
            # Validate expected entities
            for entity in expected_entities:
                if entity not in found_entities:
                    self.log(f"   ⚠️  Expected entity '{entity}' not found")
                    
            if len(response) != 3:
                self.log(f"   ⚠️  Expected 3 financial entities, found {len(response)}")
        return success

    def test_create_credit_application(self):
        """Test credit application creation"""
        application_data = {
            "dpi": "1234567890123",
            "nit": "12345678-9",
            "credit_amount": 15000.0,
            "down_payment": 2000.0,
            "product_category": "CELULARES",
            "contract_type": "SALARIADO_FORMAL",
            "photos": [
                {
                    "type": "DPI",
                    "filename": "dpi.jpg",
                    "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ..."
                },
                {
                    "type": "RECIBO_LUZ",
                    "filename": "recibo.jpg", 
                    "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ..."
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Credit Application",
            "POST",
            "credit-applications",
            201,
            data=application_data
        )
        
        if success:
            self.application_id = response.get('id')
            self.log(f"   Application ID: {self.application_id}")
            return self.application_id
        return None

    def test_process_credit_application(self, app_id):
        """Test credit application processing"""
        success, response = self.run_test(
            "Process Credit Application",
            "POST",
            f"credit-applications/{app_id}/process",
            200
        )
        
        if success:
            responses = response.get('financial_responses', [])
            self.log(f"   Financial responses received: {len(responses)}")
            for i, resp in enumerate(responses):
                entity = resp.get('entity_name', 'Unknown')
                status = resp.get('status', 'Unknown')
                amount = resp.get('approved_amount', 0)
                self.log(f"   {i+1}. {entity}: {status}" + 
                        (f" (Q{amount:,.2f})" if status == 'APPROVED' else ""))
        return success

    def test_get_credit_applications(self):
        """Test credit applications list"""
        return self.run_test("Get Credit Applications", "GET", "credit-applications", 200)

    def test_user_crud_operations(self):
        """Test user CRUD operations"""
        # Create user
        user_data = {
            "username": f"test_user_{datetime.now().strftime('%H%M%S')}",
            "password": "testpass123",
            "role": "advisor",
            "full_name": "Usuario de Prueba"
        }
        
        success, response = self.run_test(
            "Create User",
            "POST", 
            "users",
            201,
            data=user_data
        )
        
        if success:
            created_user_id = response.get('id')
            self.log(f"   Created user ID: {created_user_id}")
            
            # Update user
            update_data = {
                "full_name": "Usuario Actualizado",
                "active": True
            }
            
            success_update, _ = self.run_test(
                "Update User",
                "PUT",
                f"users/{created_user_id}",
                200,
                data=update_data
            )
            
            # Delete user
            success_delete, _ = self.run_test(
                "Delete User",
                "DELETE",
                f"users/{created_user_id}",
                200
            )
            
            return success and success_update and success_delete
        
        return False

def main():
    print("=" * 60)
    print("🏦 CREDIT PLATFORM API TESTING")
    print("=" * 60)
    
    tester = CreditPlatformTester()
    
    # Test sequence
    try:
        tester.log("🚀 Starting API tests...")
        
        # 1. Basic connectivity
        if not tester.test_root_endpoint():
            tester.log("❌ Root endpoint failed - stopping tests")
            return 1
            
        # 2. Initialize data
        tester.test_init_data()
        
        # 3. Authentication
        if not tester.test_login():
            tester.log("❌ Login failed - stopping tests")
            return 1
            
        # 4. User info
        tester.test_auth_me()
        
        # 5. Dashboard stats
        tester.test_dashboard_stats()
        
        # 6. Catalog endpoints
        tester.test_get_users()
        tester.test_get_stores()
        tester.test_get_financial_entities()
        
        # 7. Credit application workflow
        app_id = tester.test_create_credit_application()
        if app_id:
            tester.test_process_credit_application(app_id)
            tester.test_get_credit_applications()
        
        # 8. User CRUD operations
        tester.test_user_crud_operations()
        
    except KeyboardInterrupt:
        tester.log("🛑 Tests interrupted by user")
        return 1
    except Exception as e:
        tester.log(f"💥 Unexpected error: {str(e)}")
        return 1
    
    # Results
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS")
    print("=" * 60)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())