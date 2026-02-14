// ссылка на блок веб-страницы, в котором будет отображаться графика
var container;

// переменные: камера, сцена и отрисовщик
var camera, scene, renderer;

// в этой функции можно добавлять объекты и выполнять их первичную настройку
function init()
{
    // получение ссылки на блок html-страницы
    container = document.getElementById('container');
    // создание сцены
    scene = new THREE.Scene();

    // установка параметров камеры
    // 45 - угол обзора
    // window.innerWidth / window.innerHeight - соотношение сторон
    // 1 и 4000 - ближняя и дальняя плоскости отсечения
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 4000);

    // установка позиции камеры
    camera.position.set(30, 25, 50);
    
    // установка точки, на которую камера будет смотреть
    camera.lookAt(new THREE.Vector3(0, 0, 0)); 

    // создание отрисовщика
    renderer = new THREE.WebGLRenderer( { antialias: false } );
    renderer.setSize(window.innerWidth, window.innerHeight);
    
	// закрашивание экрана синим цветом, заданным в шестнадцатеричной системе
    renderer.setClearColor(new THREE.Color(0.5,0.5,0.5), 1);

    container.appendChild(renderer.domElement);

    // добавление обработчика события изменения размеров окна
    window.addEventListener('resize', onWindowResize, false);
}

function onWindowResize() 
{
    // изменение соотношения сторон для виртуальной камеры
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    
	// изменение соотношения сторон рендера
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// в этой функции можно изменять параметры объектов и обрабатывать действия пользователя
function animate() 
{
    // добавление функции на вызов при перерисовке браузером страницы 
    requestAnimationFrame(animate);
    render();   
}

function render() 
{
    // рисование кадра
    renderer.render(scene, camera);
}

// глобальная переменная для хранения карты высот
var imagedata;
var canvas = document.createElement('canvas');
var context = canvas.getContext('2d');
var img = new Image();

// загрузка изображения
img.onload = function()
{
    canvas.width = img.width;
    canvas.height = img.height;
    context.drawImage(img, 0, 0);
    imagedata = context.getImageData(0, 0, img.width, img.height);

    // пользовательская функция генерации ландшафта
    CreateTerrain();
	
	// свет
	createLight();
}

// функция генерации ландшафта
function CreateTerrain() {
    let N = 256
    let mas = new THREE.Geometry();
    for (var j = 0; j < N; j++)
        for (var i = 0; i < N; i++) {
            let pos = (i + imagedata.width * j) * 4;
            mas.vertices.push(new THREE.Vector3(i, imagedata.data[pos] / 8, j));
        }
    for (var i = 0; i < N - 1; i++)
        for (var j = 0; j < N - 1; j++) {
            mas.faces.push(new THREE.Face3((i * N) + j, (i * N) + (j + 1), (i + 1) * N + j));
            mas.faces.push(new THREE.Face3((i * N) + (j + 1), (i + 1) * N + (j + 1), (i + 1) * N + j));
            mas.faceVertexUvs[0].push([new THREE.Vector2(j/N, i/N),
                            new THREE.Vector2((j+1)/N, (i)/N),
                            new THREE.Vector2((j)/N, (i+1)/N)]);
            mas.faceVertexUvs[0].push([new THREE.Vector2((j+1)/N, (i)/N),
                            new THREE.Vector2((j+1)/N, (i+1)/N),
                            new THREE.Vector2((j)/N, (i+1)/N)]);
        }

    // считаем нормали
    mas.computeFaceNormals();
    mas.computeVertexNormals();

    // загрузка текстуры
    let tex = new THREE.TextureLoader().load('pics/grasstile.jpg');
    
    // Создание матерьяла, параметрами указано что отрисовщику следует использовать
    // цвета из вершин, а так же отрисовывать обе стороны треугольника
    let terrainMaterial = new THREE.MeshLambertMaterial({
        //map:tex,
        vertexColors: THREE.VertexColors,
        side:THREE.DoubleSide
    });
    
    // Создание объекта и установка его в определённую позицию
    terrain = new THREE.Mesh(mas, terrainMaterial);
    terrain.scale.set(0.1, 0.1, 0.1)
    terrain.position.set(-12, 0, -12);
    scene.add(terrain);
}

// свет
function createLight() {
	
	// создание точечного источника освещения заданного цвета
	var spotlight = new THREE.PointLight(new THREE.Color(1, 1, 1));

	// установка позиции источника освещения
	spotlight.position.set(20, 20, 20);

	// добавление источника в сцену
	scene.add(spotlight);
}

// загрузка изображения с картой высот
img.src = 'pics/plateau.jpg';

// функция инициализации камеры, отрисовщика, объектов сцены и т.д.
init();

// обновление данных по таймеру браузера
animate();