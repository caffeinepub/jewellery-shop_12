import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Keep old stable variable to avoid M0169 compatibility error
  stable var HARDCODED_ADMIN : Principal = Principal.fromText("cuuod-eu4an-zp7h3-heamt-lwvnw-oh26v-scqea-gqie2-yw53n-kskxi-pae");

  // New admin principal
  let HARDCODED_ADMIN_2 : Principal = Principal.fromText("hdio2-5qqsx-hzgy5-ysonu-meiyk-6kmof-mpj6t-s4h2v-5vatp-sbkpc-2qe");

  // Ensure hardcoded admins always have admin role
  func ensureHardcodedAdmins() {
    accessControlState.userRoles.add(HARDCODED_ADMIN, #admin);
    accessControlState.userRoles.add(HARDCODED_ADMIN_2, #admin);
    accessControlState.adminAssigned := true;
  };

  // Run on startup
  ensureHardcodedAdmins();

  // User Profile Management
  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management - keep Category exactly as before to preserve stable memory
  type Category = {
    #rings;
    #necklaces;
    #bangles;
    #earrings;
    #pendants;
    #bracelets;
  };

  public type Product = {
    name : Text;
    category : Category;
    description : Text;
    pricePaisa : Nat;
    weightGrams : Nat;
    imageUrl : Text;
    inStock : Bool;
    featured : Bool;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.name, product2.name);
    };
  };

  let products = Map.empty<Nat, Product>();
  var nextProductId = 1;

  func getNextProductId() : Nat {
    let id = nextProductId;
    nextProductId += 1;
    id;
  };

  type OrderStatus = {
    #pending;
    #processing;
    #completed;
    #cancelled;
  };

  public type ProductOrder = {
    productId : Nat;
    productName : Text;
    category : Category;
    size : Text;
    customizationNotes : Text;
    quantity : Nat;
    customerName : Text;
    customerPhone : Text;
    customerEmail : Text;
    deliveryAddress : Text;
    status : OrderStatus;
    timestamp : Int;
    orderedBy : Principal;
  };

  module ProductOrder {
    public func compare(order1 : ProductOrder, order2 : ProductOrder) : Order.Order {
      Nat.compare(order1.productId, order2.productId);
    };
  };

  let orders = Map.empty<Nat, ProductOrder>();
  var nextOrderId = 1;

  func getNextOrderId() : Nat {
    let id = nextOrderId;
    nextOrderId += 1;
    id;
  };

  public type ShopSettings = {
    name : Text;
    tagline : Text;
    address : Text;
    phone : Text;
    email : Text;
  };

  var shopSettings : ?ShopSettings = null;

  public type MetalPrice = {
    goldPrice : Float;
    silverPrice : Float;
    timestamp : Time.Time;
  };

  var cachedMetalPrice : ?MetalPrice = null;
  let cacheDuration : Int = 30 * 60 * 1_000_000_000;

  public shared ({ caller }) func addProduct(product : Product) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    let id = getNextProductId();
    products.add(id, product);
    id;
  };

  public shared ({ caller }) func updateProduct(id : Nat, product : Product) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (not (products.containsKey id)) {
      Runtime.trap("Product not found");
    };
    products.add(id, product);
  };

  public shared ({ caller }) func removeProduct(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can remove products");
    };
    if (not (products.containsKey id)) {
      Runtime.trap("Product not found");
    };
    products.remove(id);
  };

  public query ({ caller }) func getProduct(id : Nat) : async ?Product {
    products.get(id);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getAllProductsWithIds() : async [(Nat, Product)] {
    products.toArray();
  };

  public query ({ caller }) func getProductsByCategory(category : Category) : async [Product] {
    products.values().toArray().filter(func(product) { product.category == category }).sort();
  };

  public query ({ caller }) func getFeaturedProducts() : async [Product] {
    products.values().toArray().filter(func(product) { product.featured }).sort();
  };

  public shared ({ caller }) func submitOrder(order : ProductOrder) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can submit orders");
    };
    let id = getNextOrderId();
    let newOrder = {
      order with
      status = #pending;
      timestamp = Time.now();
      orderedBy = caller;
    };
    orders.add(id, newOrder);
    id;
  };

  public shared ({ caller }) func updateOrderStatus(id : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          order with
          status;
        };
        orders.add(id, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrder(id : Nat) : async ?ProductOrder {
    switch (orders.get(id)) {
      case (null) { null };
      case (?order) {
        if (order.orderedBy == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?order;
        } else {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
      };
    };
  };

  public query ({ caller }) func getOrdersByCustomer(customerEmail : Text) : async [ProductOrder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view orders");
    };
    let allOrders = orders.values().toArray().filter(func(order) { order.customerEmail == customerEmail });
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return allOrders.sort();
    };
    allOrders.filter(func(order) { order.orderedBy == caller }).sort();
  };

  public query ({ caller }) func getAllOrders() : async [ProductOrder] {
    Runtime.trap("Unauthorized: Only admins can view all orders.");
  };

  public query ({ caller }) func getAllOrdersAdmin() : async [ProductOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray().sort();
  };

  public shared ({ caller }) func updateShopSettings(settings : ShopSettings) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update shop settings");
    };
    shopSettings := ?settings;
  };

  public query ({ caller }) func getShopSettings() : async ?ShopSettings {
    shopSettings;
  };

  func isCacheValid(timestamp : Time.Time) : Bool {
    Time.now() - timestamp < cacheDuration;
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func getMetalPrices() : async MetalPrice {
    switch (cachedMetalPrice) {
      case (null) {};
      case (?price) {
        if (isCacheValid(price.timestamp)) {
          return price;
        };
      };
    };
    let url = "https://api.metals.live/v1/spot";
    let data = await OutCall.httpGetRequest(url, [], transform);
    switch (cachedMetalPrice) {
      case (null) {
        Runtime.trap("Failed to fetch prices, please try again later.");
      };
      case (?price) { price };
    };
  };

  public query ({ caller }) func getCategories() : async [Category] {
    [#rings, #necklaces, #bangles, #earrings, #pendants, #bracelets];
  };
};
