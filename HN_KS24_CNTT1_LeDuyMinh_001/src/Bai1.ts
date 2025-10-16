class Person {
    id:number;
    name:string;
    email:string;
    phone:string;
    constructor(id:number,name:string,email:string,phone:string) {
        this.id=id;
        this.name=name;
        this.email=email;
        this.phone=phone;
    }
    getDetails() {
        return `ID:${this.id},Name:${this.name},Email:${this.email},Phone:${this.phone}`;
    }
}

abstract class Room {
    roomId:number;
    type:string;
    pricePerNight:number;
    isAvailable:boolean;
    constructor(roomId:number,type:string,pricePerNight:number,isAvailable:boolean=true) {
        this.roomId=roomId;
        this.type=type;
        this.pricePerNight=pricePerNight;
        this.isAvailable=isAvailable;
    }
    bookRoom() {
        this.isAvailable=false;
    }
    releaseRoom() {
        this.isAvailable=true;
    }
    abstract calculateCost(nights: number): number;
}

class StandardRoom extends Room {
    constructor(roomId:number,pricePerNight:number) {
        super(roomId,"Standard",pricePerNight,true);
    }
    calculateCost(nights: number): number {
        return this.pricePerNight*nights;
    }
}
class DeluxeRoom extends Room {
    constructor(roomId:number,pricePerNight:number) {
        super(roomId,"Deluxe",pricePerNight,true);
    }
    calculateCost(nights: number): number {
        return this.pricePerNight*nights;
    }
}
class SuiteRoom extends Room {
    constructor(roomId: number, pricePerNight: number) {
        super(roomId, "Suite", pricePerNight, true);
    }
    calculateCost(nights: number): number {
        return this.pricePerNight * nights;
    }
}

class Booking {
    bookingId: number;
    customer: Person;
    room: Room;
    nights: number;
    totalCost: number;
    constructor(bookingId: number, customer: Person, room: Room, nights: number) {
        this.bookingId = bookingId;
        this.customer = customer;
        this.room = room;
        this.nights = nights;
        this.totalCost = room.calculateCost(nights);
    }
    getDetails(): string {
        return `ID: ${this.bookingId}, Customer: [${this.customer.getDetails()}], Room: ${this.room.roomId}, Nights: ${this.nights}, Cost: ${this.totalCost}`;
    }
}

class HotelManager {
    rooms: Room[] = [];
    bookings: Booking[] = [];
    customers: Person[] = [];
    private roomSeq: number = 1;
    private customerSeq: number = 1;
    private bookingSeq: number = 1;

    addCustomer(name: string, email: string, phone: string): Person {
        let customer = new Person(this.customerSeq++, name, email, phone);
        this.customers.push(customer);
        return customer;
    }
    addRoom(type: string, pricePerNight: number): void {
        let room: Room | null = null;
        const normalized = type.trim().toLowerCase();
        if (normalized === "standard") {
            room = new StandardRoom(this.roomSeq++, pricePerNight);
        } else if (normalized === "deluxe") {
            room = new DeluxeRoom(this.roomSeq++, pricePerNight);
        } else if (normalized === "suite") {
            room = new SuiteRoom(this.roomSeq++, pricePerNight);
        } else {
            alert("Loại phòng không hợp lệ: Mặc định chọn Standard");
            room = new StandardRoom(this.roomSeq++, pricePerNight);
        }

        this.rooms.push(room);
    }
    bookRoom(customerId: number, roomId: number, nights: number): Booking | undefined {
        let customer = this.customers.find(c => c.id === customerId);
        let room = this.rooms.find(r => r.roomId === roomId && r.isAvailable);
        if (customer && room) {
            room.bookRoom();
            let booking = new Booking(this.bookingSeq++, customer, room, nights);
            this.bookings.push(booking);
            return booking;
        }
        return undefined;
    }
    releaseRoom(roomId: number): void {
        let room = this.rooms.find(r => r.roomId === roomId);
        if (room) room.releaseRoom();
    }
    listAvailableRooms(): Room[] {
        return this.rooms.filter(r => r.isAvailable);
    }
    listBookingsByCustomer(customerId: number): Booking[] {
        return this.bookings.filter(b => b.customer.id === customerId);
    }
    calculateTotalRevenue(): number {
        return this.bookings.reduce((sum, b) => sum + b.totalCost, 0);
    }
    getCancellationPolicy(roomId: number): void {
        const room = this.rooms.find(r => r.roomId === roomId);
        if(!room) {
            alert("Không tìm thấy phòng!");
            return;
        }
        let policy = "";
        switch(room.type) {
            case "Standard":
                policy = "Chính sách huỷ phòng: Huỷ miễn phí trước 1 ngày";
            case "Deluxe":
                policy = "Chính sách huỷ phòng: Huỷ miễn phí trước 2 ngày, sau đó tính 50% phí";
            case "Suite":
                policy = "Chính sách huỷ phòng: Huỷ trước 3 ngày, sau đó không hoàn tiền";
            break;
            default:
                policy = "Chính sách huỷ không xác định";
        }
        alert(`Phòng ${room.roomId} (${room.type})\n${policy}`);
    }
}

let hotel = new HotelManager();
let choice = -1;
while (choice !== 12) {
    let menu = "1. Thêm khách hàng\n2. Thêm phòng\n3. Đặt phòng\n4. Trả phòng\n5. Hiển thị phòng còn trống\n6. Hiển thị danh sách đặt phòng của khách hàng\n7. Tính tổng doanh thu\n8. Đếm số lượng từng loại phòng(Chưa xong)\n9.Áp dụng giảm giá cho phòng(Chưa xong)\n10.Hiển thị các dịch vụ bổ sung của phòng(Chưa xong)\n11.Hiển thị chính sách hủy phòng\n12. Thoát";
    choice = Number(prompt(menu));
    switch (choice) {
        case 1:
            let name = prompt("Tên:");
            let email = prompt("Email:");
            let phone = prompt("SĐT:");
            let person = hotel.addCustomer(name,email,phone);
            alert(person.getDetails());
            break;
        case 2:
            let type = prompt("Nhập loại phòng(Standard/Deluxe/Suite):");
            let price = Number(prompt("Nhập giá mỗi đêm:"));
            hotel.addRoom(type || "Standard", price);
            alert("Xong");
            break;
        case 3:
            let cid = Number(prompt("ID khách hàng:"));
            let rid = Number(prompt("ID phòng:"));
            let nights = Number(prompt("Số đêm:"));
            let booking = hotel.bookRoom(cid, rid, nights);
            if (booking) {
                alert("Xong\n" + booking.getDetails());
            }else{
                alert("Fail");
            } 
            break;
        case 4:
            let releaseId = Number(prompt("ID phòng cần trả:"));
            hotel.releaseRoom(releaseId);
            alert("Xong");
            break;
        case 5:
            let avalibleRooms = hotel.listAvailableRooms();
            alert(avalibleRooms.map(r => `ID:${r.roomId}, Loại:${r.type}, Giá:${r.pricePerNight}`).join("\n"));
            break;
        case 6:
            let custId = Number(prompt("ID khách hàng:"));
            let list = hotel.listBookingsByCustomer(custId);
            alert(list.map(b => b.getDetails()).join("\n"));
            break;
        case 7:
            let total = hotel.calculateTotalRevenue();
            alert("Doanh thu: " + total);
            break;
        case 8:
            break;
        case 9:
            break;
        case 10:
            break;
        case 11:
            let cancelID = Number(prompt("Nhập ID phòng để xem chính sách huỷ: "));
            hotel.getCancellationPolicy(cancelID);
            break;
        case 12:
            alert("Xong");
            break;
        default:
            alert("Chọn lại");
    }
}