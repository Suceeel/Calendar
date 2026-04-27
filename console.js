// setTimeout(()=> {
//     console.log("Hello After 5 seconds");
// }, 5000);

// setTimeout(()=> {
//     console.log("Hello After seconds");
// }, 10000);

async function getData() {
    let res = await fetch ("https://jsonplaceholder.typicode.com/users");
    let data = await res.jason();
    console.log(Data);

}
getData();
